// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/proxy/Clones.sol";
import { PaymentStorage } from "../storage/PaymentStorage.sol";
import { AccessControlStorage } from "../storage/AccessControlStorage.sol";
import { ITemplate } from "../interfaces/ITemplate.sol";
import "../libraries/Structs.sol";

contract OrderFacet {

    error InvalidServiceID();
    error AddressIsZero();
    error AccountTypeLimit();
    error ArrayMismatch();

    event SubscribeService(bytes32 indexed id, address indexed buyer, address indexed seller, uint deposit);
    event OneTimePayment(bytes32 indexed id, address indexed receiver, address token, uint amount, uint fee);
    event SubscriptionBilling(address[] businesses, uint[] amounts, uint[] fees);

    function getPredictAddress(bytes32 _id) external view returns (address) {
        return Clones.predictDeterministicAddress(PaymentStorage.layout().template, _id);
    }

    function subscribe(bytes32 _id, address _token, address _buyer, address _seller) external {
        if (_id == bytes32(0)) revert InvalidServiceID();
        if (_token == address(0)) revert AddressIsZero();
        if (_buyer == address(0)) revert AddressIsZero();
        // seller must be busniess, busniess address will not be zero
        // if (_seller == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        ITemplate template = ITemplate(Clones.cloneDeterministic(PaymentStorage.layout().template, _id));
        uint amount = template.withdrawToken(_token, address(this));
        _subscribe(_id, _buyer, _seller, amount);
    }

    function settle(bytes32 _id, address _token, address _business) external {
        if (_id == bytes32(0)) revert InvalidServiceID();
        if (_token == address(0)) revert AddressIsZero();
        if (_business == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        ITemplate template = ITemplate(Clones.cloneDeterministic(PaymentStorage.layout().template, _id));
        uint amount = template.withdrawToken(_token, address(this));
        uint serviceFee = _calculateServiceFee(_business, amount);

        unchecked {
            PaymentStorage.layout().userAccounts[_business].balance += (amount - serviceFee);
        }

        emit OneTimePayment(_id, _business, _token, amount, serviceFee);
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

        address[] memory addresses = new address[](len);
        uint[] memory bills = new uint[](len);
        uint[] memory fees = new uint[](len);
        
        unchecked {
            for (uint i; i < len; ) {
                if (_ids[i] == bytes32(0)) revert InvalidServiceID();
                
                Service storage service = layout.subscription[_ids[i]];
                address buyer = service.buyer;
                address seller = service.seller;
                uint amount = _amounts[i];
                uint serviceFee = _calculateServiceFee(seller, amount);

                Account storage buyerAccount = layout.userAccounts[buyer];
                userBalance = buyerAccount.balance;
                userSecurity = service.security;

                if (userBalance + userSecurity < amount) continue;

                if (userBalance < amount) {
                    remainingAmount = amount - userBalance;
                    buyerAccount.balance = 0;
                    service.security = userSecurity - remainingAmount;
                } else {
                    buyerAccount.balance -= amount;
                }

                service.lastConsume = amount;
                layout.userAccounts[seller].balance += (amount - serviceFee);
                layout.serviceIncome += serviceFee;

                addresses[i] = seller;
                bills[i] = amount;
                fees[i] = serviceFee;

                ++i;
            }
        }

        emit SubscriptionBilling(addresses, bills, fees);
    }

    function _subscribe(
        bytes32 _id,
        address _buyer,
        address _seller,
        uint _amount
    ) internal {
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (layout.subscription[_id].buyer != address(0)) revert InvalidServiceID();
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

    function _calculateServiceFee(address _user, uint _amount) internal view returns (uint) {
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        unchecked {
            uint globalBaseFee = layout.baseFee;
            uint userBaseFee = layout.userAccounts[_user].baseFee;

            if (userBaseFee == 0) {
                return _amount / globalBaseFee;
            }

            return _amount * (userBaseFee < globalBaseFee ? userBaseFee : globalBaseFee) / 100_000;
        }
    }

}