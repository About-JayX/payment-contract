// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/proxy/Clones.sol";
import { PaymentStorage } from "../storage/PaymentStorage.sol";
import { AccessControlStorage } from "../storage/AccessControlStorage.sol";
import { ITemplate } from "../interfaces/ITemplate.sol";
import { Service, AccountType } from "../libraries/Structs.sol";

contract OrderFacet {

    error InvalidID();
    error AddressIsZero();
    error AccountTypeLimit();

    event SubscribeService(bytes32 indexed id, address indexed buyer, address indexed seller, uint deposit);
    event OneTimePayment(bytes32 indexed id, address indexed receiver, address token, uint amount);

    function getPredictAddress(bytes32 _id) external view returns (address) {
        return Clones.predictDeterministicAddress(PaymentStorage.layout().template, _id);
    }

    function subscribe(bytes32 _id, address _token, address _buyer, address _seller) external {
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
        if (_token == address(0)) revert AddressIsZero();
        if (_business == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        ITemplate template = ITemplate(Clones.cloneDeterministic(PaymentStorage.layout().template, _id));
        uint amount = template.withdrawToken(_token, address(this));

        unchecked {
            PaymentStorage.layout().userAccounts[_business].balance += amount;
        }

        emit OneTimePayment(_id, _business, _token, amount);
    }

    function _subscribe(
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

}