// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {PaymentStorage} from "../storage/PaymentStorage.sol";
import {AccessControlStorage} from "../storage/AccessControlStorage.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../libraries/Structs.sol";

contract ManagerFacet {
    
    using SafeERC20 for IERC20;

    error AddressIsZero();
    error InvalidAmount();
    error InvalidBaseFee();
    error InvalidFeeDiscount();
    error InvalidID();
    error SubIsTerminate();
    error InsufSubDeposit(bytes32 id);
    error InsufSubBalance(bytes32 id);
    error InsufProtocolIncome();

    event BaseFeeChanged(uint feeRatio);
    event FeeDiscountChanged(address user, uint discountRatio);
    event TokenRegisterChanged(address addr, bool enable);
    event TemplateAddressChanged(address addr);
    event WithdrawProtocolIncome(address token, address to, uint amount);
    event SubTerminated(
        bytes32 indexed id,
        address buyer,
        address seller,
        address token,
        uint buyerRefund,
        uint sellerIncome,
        uint fee
    );

    function isRegisteredToken(address _token) external view returns (bool) {
        return PaymentStorage.layout().registeredToken[_token];
    }

    function getTemplateAddress() external view returns (address) {
        return PaymentStorage.layout().template;
    }

    function getBaseFee() external view returns (uint) {
        return PaymentStorage.layout().baseFee;
    }

    function getProtocolIncome(address _token) external view returns (uint) {
        return PaymentStorage.layout().protocolIncome[_token];
    }

    function registerToken(address _token) external {
        if (_token == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().registeredToken[_token] = true;
        emit TokenRegisterChanged(_token, true);
    }

    function unregisterToken(address _token) external {
        if (_token == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().registeredToken[_token] = false;
        emit TokenRegisterChanged(_token, false);
    }

    function setTemplateAddress(address _addr) external {
        if (_addr == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().template = _addr;
        emit TemplateAddressChanged(_addr);
    }

    function setBaseFee(uint _feeRatio) external {
        if (_feeRatio > 100000) revert InvalidBaseFee();
        AccessControlStorage.enforceIsRole(AccessControlStorage.MANAGER_ROLE);

        PaymentStorage.layout().baseFee = _feeRatio;
        emit BaseFeeChanged(_feeRatio);
    }

    function setUserFeeDiscount(address _user, uint _discount) external {
        if (_user == address(0)) revert AddressIsZero();
        if (_discount > 100) revert InvalidFeeDiscount();
        AccessControlStorage.enforceIsRole(AccessControlStorage.MANAGER_ROLE);

        PaymentStorage.layout().userAccounts[_user].feeDiscount = _discount;
        emit FeeDiscountChanged(_user, _discount);
    }

    function withdrawProtocolIncome(
        address _token,
        address _to,
        uint _amount
    ) external {
        if (_token == address(0)) revert AddressIsZero();
        if (_to == address(0)) revert AddressIsZero();
        if (_amount == 0) revert InvalidAmount();
        AccessControlStorage.enforceIsOwner();
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (_amount > layout.protocolIncome[_token])
            revert InsufProtocolIncome();

        unchecked {
            layout.protocolIncome[_token] -= _amount;
        }
        IERC20(_token).safeTransfer(_to, _amount);

        emit WithdrawProtocolIncome(_token, _to, _amount);
    }

    function terminate(bytes32 _id, uint _deposit, uint _amount) external {
        AccessControlStorage.enforceIsRole(AccessControlStorage.MANAGER_ROLE);

        _terminate(_id, _deposit, _amount);
    }

    function _terminate(bytes32 _id, uint _deposit, uint _amount) internal {
        if (_id == bytes32(0)) revert InvalidID();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Subscription storage sub = layout.subscriptions[_id];

        if (sub.terminated) revert SubIsTerminate();

        // avoid mutating original value
        uint deposit = sub.deposit;
        uint balance = sub.balance;
        if (deposit < _deposit) revert InsufSubDeposit(_id);
        if (balance < _amount) revert InsufSubBalance(_id);

        uint fee;
        uint buyerRefund;
        uint sellerIncome;
        address token = sub.token;
        // Overflow not possible: the sum of all balances is capped by usdt totalSupply, and the sum is preserved by
        unchecked {
            uint v1 = deposit - _deposit;
            uint v2 = balance - _amount;
            uint total = _deposit + _amount;

            fee = PaymentStorage.calculateServiceFee(sub.seller, total);
            buyerRefund = v1 + v2;
            sellerIncome = total - fee;

            layout.userAccounts[sub.buyer].balances[token] += buyerRefund;
            layout.userAccounts[sub.seller].balances[token] += sellerIncome;
            layout.protocolIncome[token] += fee;

            sub.deposit = 0;
            sub.balance = 0;
            sub.terminated = true;
        }

        emit SubTerminated(
            _id,
            sub.buyer,
            sub.seller,
            token,
            buyerRefund,
            sellerIncome,
            fee
        );
    }
}
