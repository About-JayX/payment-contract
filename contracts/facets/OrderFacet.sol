// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/proxy/Clones.sol";
import { PaymentStorage } from "../storage/PaymentStorage.sol";
import { AccessControlStorage } from "../storage/AccessControlStorage.sol";
import { ITemplate } from "../interfaces/ITemplate.sol";

interface IPayment {
    function subscribe(bytes32 _id, address _buyer, address _seller, uint _amount) external;
}

contract OrderFacet {

    error AddressIsZero();

    function getPredictAddress(bytes32 _id) external view returns (address) {
        return Clones.predictDeterministicAddress(PaymentStorage.layout().template, _id);
    }

    function execute(bytes32 _id, address _token, address _buyer, address _seller) external {
        if (_token == address(0)) revert AddressIsZero();
        AccessControlStorage.enforceIsOwner();

        ITemplate template = ITemplate(Clones.cloneDeterministic(PaymentStorage.layout().template, _id));
        uint amount = template.withdrawToken(_token, address(this));
        IPayment(address(this)).subscribe(_id, _buyer, _seller, amount);
    }

}