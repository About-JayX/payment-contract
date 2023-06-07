// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { PaymentStorage } from "../storage/PaymentStorage.sol";
import "../libraries/Structs.sol";

contract AccountFacet {

    error InvalidAmount();
    error InvalidServiceID();
    error UnauthService();
    error ServiceIsTerminate();
    error InsufficientBalance();

    event DepositBalance(address indexed user, uint indexed amount);
    event DepositSecurity(bytes32 indexed id, uint indexed amount);
    event WithdrawBalance(address indexed user, uint indexed amount);
    event WithdrawSecurity(bytes32 indexed id, address indexed user, uint indexed amount);

    function getAccountType(address _user) external view returns (AccountType) {
        return PaymentStorage.layout().userAccounts[_user].accountType;
    }

    function getUserAccount(address _user) external view returns (Account memory) {
        return PaymentStorage.layout().userAccounts[_user];
    }

    function getService(bytes32 _id) external view returns (Service memory) {
        return PaymentStorage.layout().subscription[_id];
    }

    function getWithdrawSecurityQuota(bytes32 _id) external view returns (uint) {
        return _withdrawSecurityQuota(_id);
    }

    function isTerminated(bytes32 _id) external view returns (bool) {
        return PaymentStorage.layout().subscription[_id].terminated;
    }

    function depositBalance(uint _amount) external {
        if (_amount == 0) revert InvalidAmount();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        IERC20(layout.usdt).transferFrom(msg.sender, address(this), _amount);
        // Overflow not possible: the sum of all balances is capped by usdt totalSupply, and the sum is preserved by
        unchecked {
            layout.userAccounts[msg.sender].balance += _amount;
        }

        emit DepositBalance(msg.sender, _amount);
    }

    function depositSecurity(bytes32 _id, uint _amount) external {
        if (_id == bytes32(0)) revert InvalidServiceID();
        if (_amount == 0) revert InvalidAmount();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (layout.subscription[_id].terminated) revert ServiceIsTerminate();

        IERC20(layout.usdt).transferFrom(msg.sender, address(this), _amount);
        layout.subscription[_id].security += _amount;

        emit DepositSecurity(_id, _amount);
    }

    function withdrawBalance(uint _amount) external {
        if (_amount == 0) revert InvalidAmount();
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (layout.userAccounts[msg.sender].balance < _amount) revert InsufficientBalance();

        unchecked {
            layout.userAccounts[msg.sender].balance -= _amount;
        }
        IERC20(layout.usdt).transfer(msg.sender, _amount);

        emit WithdrawBalance(msg.sender, _amount);
    }

    function withdrawSecurity(bytes32 _id, uint _amount) external {
        if (_id == bytes32(0)) revert InvalidServiceID();
        if (_amount == 0) revert InvalidAmount();
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (layout.subscription[_id].buyer != msg.sender) revert UnauthService();
        if (layout.subscription[_id].terminated) revert ServiceIsTerminate();
        
        uint quota = _withdrawSecurityQuota(_id);
        if (quota < _amount) revert InsufficientBalance();
        IERC20(layout.usdt).transfer(msg.sender, _amount);

        Service storage service = layout.subscription[_id];
        unchecked {
            service.security -= _amount;
        }

        emit WithdrawSecurity(_id, msg.sender, _amount);
    }

    function _withdrawSecurityQuota(bytes32 _id) internal view returns (uint) {
        Service memory service = PaymentStorage.layout().subscription[_id];
        unchecked {
            uint security = service.security;
            uint double = service.lastConsume * 2;
            return double < security ? security - double : 0;
        }
    }

}