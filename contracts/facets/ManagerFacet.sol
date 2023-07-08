// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { PaymentStorage } from "../storage/PaymentStorage.sol";
import { AccessControlStorage } from "../storage/AccessControlStorage.sol";
import { Calculator } from  "../internals/Calculator.sol";
import "../libraries/Structs.sol";

contract ManagerFacet is Calculator {

    error AddressIsZero();
    error InvalidAmount();
    error InvalidBaseFee();
    error InvalidFeeDiscount();
    error InvalidServiceID();
    error UnauthService();
    error ServiceTerminated();
    error InsufficientBalance();

    event BaseFeeChanged(uint fee);
    event FeeDiscountChanged(address user, uint discount);
    event CurrencyAddressChanged(address addr);
    event TemplateAddressChanged(address addr);
    event WithdrawServiceIncome(address indexed operator, address indexed to, uint amount);
    event AccountTypeChanged(address indexed user, uint indexed accountType);
    event TerminateService(bytes32 indexed id, address indexed operator, address buyer, address seller, uint amount, uint fee);

    function getUSDTAddress() external view returns (address) {
        return PaymentStorage.layout().usdt;
    }

    function getTemplateAddress() external view returns (address) {
        return PaymentStorage.layout().template;
    }

    function getBaseFee() external view returns (uint) {
        return PaymentStorage.layout().baseFee;
    }

    function getServiceIncome() external view returns (uint) {
        return PaymentStorage.layout().serviceIncome;
    }

    function setUSDTAddress(address _addr) external {
        if (_addr == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();
        
        PaymentStorage.layout().usdt = _addr;
        emit CurrencyAddressChanged(_addr);
    }

    function setTemplateAddress(address _addr) external {
        if (_addr == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().template = _addr;
        emit TemplateAddressChanged(_addr);
    }

    function setBaseFee(uint _feeRatio) external {
        if (_feeRatio > 100000) revert InvalidBaseFee();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().baseFee = _feeRatio;
        emit BaseFeeChanged(_feeRatio);
    }

    function setUserFeeDiscount(address _user, uint _discount) external {
        if (_user == address(0)) revert AddressIsZero();
        if (_discount > 100) revert InvalidFeeDiscount();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().userAccounts[_user].feeDiscount = _discount;
        emit FeeDiscountChanged(_user, _discount);
    }

    function withdrawServiceIncome(address _to, uint _amount) external {
        if (_to == address(0)) revert AddressIsZero();
        if (_amount == 0) revert InvalidAmount();
        AccessControlStorage.enforceIsOwner();
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        if (_amount > layout.serviceIncome) revert InsufficientBalance();

        unchecked {
            layout.serviceIncome -= _amount;
        }
        IERC20(layout.usdt).transfer(_to, _amount);

        emit WithdrawServiceIncome(msg.sender, _to, _amount);
    }

    function setAccountType(address _user, AccountType _type) external {
        if (_user == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.layout().userAccounts[_user].accountType = _type;
        emit AccountTypeChanged(_user, uint(_type));
    }

    function terminateByBusiness(bytes32 _id, uint _amount) external {
        _terminate(_id, _amount, false);
    }

    function terminateByOwner(bytes32 _id, uint _amount) external {
        _terminate(_id, _amount, true);
    }

    function _terminate(
        bytes32 _id,
        uint _amount,
        bool _force
    ) internal {
        if (_id == bytes32(0)) revert InvalidServiceID();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Service storage service = layout.subscription[_id];

        if (service.terminated) revert ServiceTerminated();

        if (_force) {
            AccessControlStorage.enforceIsOwner();
        } else {
            if (service.seller != msg.sender) revert UnauthService();
        }

        // avoid mutating original value
        uint deposit = service.security;
        if (deposit < _amount) revert InsufficientBalance();

        uint fee;
        // Overflow not possible: the sum of all balances is capped by usdt totalSupply, and the sum is preserved by
        unchecked {
            if (_amount == 0) {
                layout.userAccounts[service.buyer].balance += deposit;
                service.security = 0;
            } else {
                uint remaining = deposit - _amount;
                fee = _getServiceFee(service.seller, _amount);
                layout.userAccounts[service.buyer].balance += remaining;
                layout.userAccounts[service.seller].balance += (_amount - fee);
                layout.serviceIncome += fee;
                service.security = 0;
            }
        }
        service.terminated = true;
        
        emit TerminateService(_id, msg.sender, service.buyer, service.seller, _amount, fee);
    }

}