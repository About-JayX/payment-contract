// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/proxy/Clones.sol";
import { PaymentStorage } from "../storage/PaymentStorage.sol";
import { AccessControlStorage } from "../storage/AccessControlStorage.sol";
import { ITemplate } from "../interfaces/ITemplate.sol";
import "../libraries/Structs.sol";

contract OrderFacet {

    error InvalidValue();
    error InvalidAmount();
    error InvalidToken();
    error InvalidID();
    error InsufSubBalance(bytes32 id);
    error AddressIsZero();
    error ArrayMismatch();

    event SubEstablished(bytes32 indexed id, address buyer, address seller, address token, uint deposit, uint balance);
    event SettlementAssets(bytes32 indexed id, address payer, address receiver, address token, uint amount, uint fee);
    event SubscriptionBilling(bytes32[] ids, uint[] amounts, uint[] fees);

    function getPredictAddress(bytes32 _id) external view returns (address) {
        return Clones.predictDeterministicAddress(PaymentStorage.layout().template, _id);
    }

    function estimateServiceFee(uint _amount) external view returns (uint) {
        if (_amount == 0) return 0;
        return PaymentStorage.calculateServiceFee(msg.sender, _amount);
    }

    function subscribe(bytes32 _id, address _token, address _buyer, address _seller, uint _deposit, uint _balance) external {
        if (_id == bytes32(0)) revert InvalidID();
        if (_token == address(0)) revert AddressIsZero();
        if (_buyer == address(0)) revert AddressIsZero();
        if (_seller == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsRole(AccessControlStorage.MANAGER_ROLE);

        ITemplate template = ITemplate(Clones.cloneDeterministic(PaymentStorage.layout().template, _id));
        uint amount = template.withdrawToken(_token, address(this));
        if (_deposit + _balance != amount) revert InvalidAmount();

        _subscribe(_id, _token, _buyer, _seller, _deposit, _balance);
    }

    function settle(bytes32 _id, address _token, address _payer, address _receiver) external {
        if (_id == bytes32(0)) revert InvalidID();
        if (_token == address(0)) revert AddressIsZero();
        if (_payer == address(0)) revert AddressIsZero();
        if (_receiver == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsRole(AccessControlStorage.MANAGER_ROLE);
        
        PaymentStorage.Layout storage layout = PaymentStorage.layout();

        ITemplate template = ITemplate(Clones.cloneDeterministic(layout.template, _id));
        uint amount = template.withdrawToken(_token, address(this));
        uint fee = PaymentStorage.calculateServiceFee(_receiver, amount);

        unchecked {
            layout.userAccounts[_receiver].balances[_token] += (amount - fee);
            layout.protocolIncome[_token] += fee;
        }

        emit SettlementAssets(_id, _payer, _receiver, _token, amount, fee);
    }

    function billing(
        bytes32[] calldata _ids,
        uint[] calldata _amounts
    ) external {
        AccessControlStorage.enforceIsRole(AccessControlStorage.MANAGER_ROLE);

        uint len = _ids.length;
        if (len != _amounts.length) revert ArrayMismatch();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();

        bytes32[] memory subIds = new bytes32[](len);
        uint[] memory bills = new uint[](len);
        uint[] memory fees = new uint[](len);
        
        unchecked {
            for (uint i; i < len; ) {
                bytes32 id = _ids[i];
                if (id == bytes32(0)) revert InvalidID();

                Subscription storage sub = layout.subscriptions[id];
                if (sub.buyer == address(0)) revert InvalidID();
                address token = sub.token;
                address seller = sub.seller;
                uint amount = _amounts[i];

                if (amount == 0) revert InvalidAmount();
                uint fee = PaymentStorage.calculateServiceFee(seller, amount);

                if (sub.balance < amount) revert InsufSubBalance(id);

                sub.balance -= amount;
                layout.userAccounts[seller].balances[token] += (amount - fee);
                layout.protocolIncome[token] += fee;

                subIds[i] = id;
                bills[i] = amount;
                fees[i] = fee;

                ++i;
            }
        }

        emit SubscriptionBilling(subIds, bills, fees);
    }

    function _subscribe(
        bytes32 _id,
        address _token,
        address _buyer,
        address _seller,
        uint _deposit,
        uint _balance
    ) internal {
        if (_deposit == 0) revert InvalidValue();
        if (_balance == 0) revert InvalidValue();
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (!layout.registeredToken[_token]) revert InvalidToken();

        Subscription storage sub = layout.subscriptions[_id];
        sub.token = _token;
        sub.buyer = _buyer;
        sub.seller = _seller;
        unchecked {
            sub.deposit = _deposit;
            sub.balance = _balance;
        }
        
        emit SubEstablished(_id, _buyer, _seller, _token, _deposit, _balance);
    }

}