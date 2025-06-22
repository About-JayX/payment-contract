// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {PaymentStorage} from "../storage/PaymentStorage.sol";
import {AccessControlStorage} from "../storage/AccessControlStorage.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../libraries/Structs.sol";

contract AdminFacet {

    using SafeERC20 for IERC20;

    error AddressIsZero();
    error InsufBalance();

    function withdrawAsset(address _token, address _target, address _to) external {
        if (_token == address(0)) revert AddressIsZero();
        if (_target == address(0)) revert AddressIsZero();
        if (_to == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        Account storage account = layout.userAccounts[_target];
        uint amount = account.balances[_token];
        if (amount == 0) revert InsufBalance();

        account.balances[_token] = 0;
        IERC20(_token).safeTransfer(_to, amount);
    }
}