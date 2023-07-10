// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import "@openzeppelin/contracts/access/IAccessControl.sol";
import "../libraries/Structs.sol";

interface IPayment is IAccessControl {

    error AddressIsZero();
    error InvalidAmount();
    error InvalidBaseFee();
    error InvalidFeeDiscount();
    error InvalidServiceID();
    error UnauthService();
    error ArrayMismatch();
    error AccountTypeLimit();
    error ServiceTerminated();
    error InsufficientBalance();
    error NotRoleAuthorizedError(bytes32, address user);

    event BaseFeeChanged(uint fee);
    event FeeDiscountChanged(address user, uint discount);
    event CurrencyAddressChanged(address addr);
    event TemplateAddressChanged(address addr);
    event DepositBalance(address indexed user, uint amount);
    event DepositSecurity(bytes32 indexed id, address indexed user, uint amount);
    event WithdrawBalance(address indexed user, address indexed to, uint amount);
    event WithdrawSecurity(bytes32 indexed id, address indexed user, address indexed to, uint amount);
    event WithdrawServiceIncome(address indexed operator, address indexed to, uint amount);
    event AccountTypeChanged(address indexed user, uint indexed accountType);
    event SubscribeService(bytes32 indexed id, address buyer, address seller, uint security);
    event OneTimePayment(bytes32 indexed id, address receiver, address token, uint amount, uint fee);
    event SubscriptionBilling(bytes32[] ids, uint[] amounts, uint[] fees);
    event TerminateService(bytes32 indexed id, address indexed operator, address buyer, address seller, uint amount, uint fee);

    // AccountFacet
    function getAccountType(address _user) external view returns (AccountType);

    function getUserAccount(address _user) external view returns (Account memory);

    function getService(bytes32 _id) external view returns (Service memory);

    function getWithdrawSecurityQuota(bytes32 _id) external view returns (uint);

    function depositBalance(uint _amount) external;

    function depositSecurity(bytes32 _id, uint _amount) external;

    function withdrawBalance(address _to, uint _amount) external;

    function withdrawSecurity(bytes32 _id, address _to, uint _amount) external;

    // ManagerFacet
    function getUSDTAddress() external view returns (address);

    function getTemplateAddress() external view returns (address);

    function getBaseFee() external view returns (uint);

    function getServiceIncome() external view returns (uint);

    function setUSDTAddress(address _addr) external;

    function setTemplateAddress(address _addr) external;

    function setBaseFee(uint _baseFee) external;

    function setUserFeeDiscount(address _user, uint _discount) external;

    function withdrawServiceIncome(address _to, uint _amount) external;

    function setAccountType(address _user, AccountType _type) external;

    function terminateByBusiness(bytes32 _id, uint _amount) external;

    function terminateByOwner(bytes32 _id, uint _amount) external;

    // OrderFacet
    function getPredictAddress(bytes32 _id) external view returns (address);

    function estimateServiceFee(uint _amount) external view returns (uint);

    function subscribe(bytes32 _id, address _token, address _buyer, address _seller) external;

    function settle(bytes32 _id, address _token, address _receiver) external;

    function billing(
        bytes32[] calldata _ids,
        uint[] calldata _amounts
    ) external;

}