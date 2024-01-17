// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {PaymentStorage} from "../storage/PaymentStorage.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../libraries/Structs.sol";

contract AccountFacet {

    using SafeERC20 for IERC20;
    
    error AddressIsZero();
    error InvalidAmount();
    error InvalidToken();
    error InvalidID();
    error InvalidSubscription();
    error SubIsTerminate();
    error InsufBalance();

    event DepositBalance(
        address indexed caller,
        address indexed token,
        uint amount
    );
    event WithdrawBalance(
        address indexed caller,
        address indexed token,
        address indexed to,
        uint amount
    );
    event IncreaseSubDeposit(
        address indexed caller,
        address token,
        uint amount,
        bytes32 id
    );
    event IncreaseSubBalance(
        address indexed caller,
        address token,
        uint amount,
        bytes32 id
    );

    function getTokenBalance(
        address _user,
        address _token
    ) external view returns (uint) {
        return PaymentStorage.layout().userAccounts[_user].balances[_token];
    }

    function getTokensBalance(
        address _user,
        address[] calldata _tokens
    ) external view returns (uint[] memory) {
        Account storage account = PaymentStorage.layout().userAccounts[_user];
        uint len = _tokens.length;
        uint[] memory tokenBalance = new uint[](len);
        for (uint i; i < len; i++) {
            tokenBalance[i] = account.balances[_tokens[i]];
        }

        return tokenBalance;
    }

    function getUserFeeDiscount(address _user) external view returns (uint) {
        return PaymentStorage.layout().userAccounts[_user].feeDiscount;
    }

    function getUserAccount(
        address _user,
        address[] calldata _tokens
    ) external view returns (uint, uint[] memory) {
        Account storage account = PaymentStorage.layout().userAccounts[_user];
        uint len = _tokens.length;
        uint[] memory tokenBalance = new uint[](len);
        for (uint i; i < len; i++) {
            tokenBalance[i] = account.balances[_tokens[i]];
        }

        return (account.feeDiscount, tokenBalance);
    }

    function getSubscription(
        bytes32 _id
    ) external view returns (Subscription memory) {
        return PaymentStorage.layout().subscriptions[_id];
    }

    function isTerminated(bytes32 _id) external view returns (bool) {
        return PaymentStorage.layout().subscriptions[_id].terminated;
    }

    function depositBalance(address _token, uint _amount) external {
        if (_token == address(0)) revert AddressIsZero();
        if (_amount == 0) revert InvalidAmount();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (!layout.registeredToken[_token]) revert InvalidToken();
        IERC20(_token).safeTransferFrom(msg.sender, address(this), _amount);
        // Overflow not possible: the sum of all balances is capped by usdt totalSupply, and the sum is preserved by
        unchecked {
            layout.userAccounts[msg.sender].balances[_token] += _amount;
        }

        emit DepositBalance(msg.sender, _token, _amount);
    }

    function withdrawBalance(
        address _token,
        address _to,
        uint _amount
    ) external {
        if (_token == address(0)) revert AddressIsZero();
        if (_to == address(0)) revert AddressIsZero();
        if (_amount == 0) revert InvalidAmount();
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Account storage account = layout.userAccounts[msg.sender];
        if (account.balances[_token] < _amount) revert InsufBalance();

        IERC20(_token).safeTransfer(_to, _amount);
        unchecked {
            account.balances[_token] -= _amount;
        }

        emit WithdrawBalance(msg.sender, _token, _to, _amount);
    }

    function increaseSubDeposit(bytes32 _id, uint _amount) external {
        if (_id == bytes32(0)) revert InvalidID();
        if (_amount == 0) revert InvalidAmount();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Subscription storage sub = layout.subscriptions[_id];
        if (sub.terminated) revert SubIsTerminate();
        if (sub.seller == address(0)) revert InvalidSubscription();
        if (sub.buyer == address(0)) revert InvalidSubscription();
        if (sub.token == address(0)) revert InvalidSubscription();

        IERC20(sub.token).safeTransferFrom(msg.sender, address(this), _amount);
        sub.deposit += _amount;

        emit IncreaseSubDeposit(msg.sender, sub.token, _amount, _id);
    }

    function increaseSubBalance(bytes32 _id, uint _amount) external {
        if (_id == bytes32(0)) revert InvalidID();
        if (_amount == 0) revert InvalidAmount();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Subscription storage sub = layout.subscriptions[_id];
        if (sub.terminated) revert SubIsTerminate();
        if (sub.seller == address(0)) revert InvalidSubscription();
        if (sub.buyer == address(0)) revert InvalidSubscription();
        if (sub.token == address(0)) revert InvalidSubscription();

        IERC20(sub.token).safeTransferFrom(msg.sender, address(this), _amount);
        sub.balance += _amount;

        emit IncreaseSubBalance(msg.sender, sub.token, _amount, _id);
    }
}
