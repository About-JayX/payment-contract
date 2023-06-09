// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import { PaymentStorage } from "../storage/PaymentStorage.sol";

abstract contract ServiceFee {
    
    function _calculateServiceFee(address _user, uint _amount) internal view returns (uint) {
        PaymentStorage.Layout storage layout = PaymentStorage.layout();
        uint baseFee = layout.baseFee;
        if (baseFee == 0) return 0;
        unchecked {
            uint discount = layout.userAccounts[_user].feeDiscount;

            if (discount == 0) {
                return _amount * baseFee / 100_000;
            }

            return _amount * baseFee * discount / 10_000_000;
        }
    }

}