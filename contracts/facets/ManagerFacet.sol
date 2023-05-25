// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import { PaymentStorage } from "../storage/PaymentStorage.sol";
import { AccessControlStorage } from "../storage/AccessControlStorage.sol";
import "../libraries/Structs.sol";

contract ManagerFacet {

    error InvalidID();
    error AmountIsZero();
    error AddressIsZero();
    error ArrayMismatch();
    error InvalidService();
    error AccountTypeLimit();
    error ServiceIsTerminate();
    error InsufficientSecurity();

    event AccountTypeChange(address indexed user, uint indexed accountType);
    event SubscribeService(bytes32 indexed id, address indexed buyer, address indexed seller, uint deposit);
    event TerminateService(bytes32 indexed id, address indexed operator, address buyer, address seller, uint amount);

    function setUSDTAddress(address _addr) external {
        if (_addr == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();
        
        PaymentStorage.layout().usdt = _addr;
    }

    function setAccountType(address _user, AccountType _type) external {
        if (_user == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().userAccounts[_user].accountType = _type;
        emit AccountTypeChange(_user, uint(_type));
    }

    function terminateByBusiness(bytes32 _id, uint _amount) external {
        _terminate(_id, _amount, false);
    }

    // for admin to terminate any user
    function terminateByOwner(bytes32 _id, uint _amount) external {
        _terminate(_id, _amount, true);
    }

    function subscribe(bytes32 _id, address _buyer, address _seller, uint _amount) external {
        if (_buyer == address(0)) revert AddressIsZero();
        if (_amount == 0) revert AmountIsZero();
        AccessControlStorage.enforceIsOrderFactory();
        _handleSubscribe(_id, _buyer, _seller, _amount);
    }

    function billing(
        bytes32[] calldata _ids,
        uint[] calldata _amounts
    ) external {
        AccessControlStorage.enforceIsOwner();

        uint len = _ids.length;
        if (len != _amounts.length) revert ArrayMismatch();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        uint userBalance;
        uint userSecurity;
        uint remainingAmount;

        unchecked {
            for (uint i; i < len; ) {
                Service storage service = layout.subscription[_ids[i]];
                address buyer = service.buyer;
                address seller = service.seller;
                uint amount = _amounts[i];

                Account storage account = layout.userAccounts[buyer];
                userBalance = account.balance;
                userSecurity = service.security;

                if (userBalance + userSecurity < amount) continue;

                if (userBalance < amount) {
                    remainingAmount = amount - userBalance;
                    account.balance = 0;
                    service.security = userSecurity - remainingAmount;
                } else {
                    account.balance -= amount;
                }

                service.lastConsume = amount;
                layout.userAccounts[seller].balance += amount;

                ++i;
            }
        }
    }

    function _handleSubscribe(
        bytes32 _id,
        address _buyer,
        address _seller,
        uint _amount
    ) internal {
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (layout.subscription[_id].buyer != address(0)) revert InvalidID();
        if (layout.userAccounts[_seller].accountType != AccountType.Business) revert AccountTypeLimit();

        Service storage service = layout.subscription[_id];
        service.buyer = _buyer;
        service.seller = _seller;
        unchecked {
            service.security = _amount;
            service.lastConsume = _amount / 2;
        }
        
        emit SubscribeService(_id, _buyer, _seller, _amount);
    }

    function _terminate(
        bytes32 _id,
        uint _amount,
        bool _force
    ) internal {
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Service storage service = layout.subscription[_id];

        if (service.end) revert ServiceIsTerminate();

        if (_force) {
            AccessControlStorage.enforceIsOwner();
        } else {
            if (service.seller != msg.sender) revert InvalidService();
        }

        // avoid mutating original value
        uint deposit = service.security;
        if (deposit < _amount) revert InsufficientSecurity();

        // Overflow not possible: the sum of all balances is capped by usdt totalSupply, and the sum is preserved by
        unchecked {
            if (_amount == 0) {
                layout.userAccounts[service.buyer].balance += deposit;
                service.security = 0;
            } else {
                uint remaining = deposit - _amount;
                layout.userAccounts[service.buyer].balance += remaining;
                layout.userAccounts[service.seller].balance += _amount;
                service.security = 0;
            }
        }
        service.end = true;
        
        emit TerminateService(_id, msg.sender, service.buyer, service.seller, _amount);
    }

}