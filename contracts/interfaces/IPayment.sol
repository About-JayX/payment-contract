// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import "@openzeppelin/contracts/access/IAccessControl.sol";
import "./IDiamondCut.sol";
import "../libraries/Structs.sol";

interface IPayment is IAccessControl, IDiamondCut {

    error AddressIsZero();
    error InvalidAmount();
    error InvalidToken();
    error InvalidBaseFee();
    error InvalidFeeDiscount();
    error InvalidServiceID();
    error UnauthService();
    error ArrayMismatch();
    error AccountTypeLimit();
    error ServiceTerminated();
    error InsufficientBalance();
    error NotRoleAuthorizedError(bytes32, address user);

    event BaseFeeChanged(uint feeRatio);
    event FeeDiscountChanged(address user, uint discountRatio);
    event TokenRegisterChanged(address addr, bool enable);
    event TemplateAddressChanged(address addr);
    event DepositBalance(address indexed caller, address indexed token, uint amount);
    event DepositSecurity(address indexed caller, address token, uint amount, bytes32 id);
    event WithdrawBalance(address indexed caller, address indexed token, address indexed to, uint amount);
    event WithdrawSecurity(address indexed caller, address token, address indexed to, uint amount, bytes32 id);
    event WithdrawProtocolIncome(address indexed caller, address token, address to, uint amount);
    event AccountTypeChanged(address indexed user, uint indexed accountType);
    event SubscribeService(bytes32 indexed id, address buyer, address seller, address token, uint security);
    event SettlementAssets(bytes32 indexed id, address payer, address receiver, address token, uint amount, uint fee);
    event SubscriptionBilling(bytes32[] ids, uint[] amounts, uint[] fees);
    event TerminateService(bytes32 indexed id, address indexed caller, address buyer, address seller, address token, uint amount, uint remaining, uint fee);
    
    // AccountFacet
    function getAccountType(address _user) external view returns (AccountType);

    function getTokenBalance(address _user, address _token) external view returns (uint);

    function getUserFeeDiscount(address _user) external view returns (uint);

    function getUserAccount(address _user, address[] calldata _tokens) external view returns (uint8, uint, uint[] memory);

    function getService(bytes32 _id) external view returns (Service memory);

    function getWithdrawSecurityQuota(bytes32 _id) external view returns (uint);

    function isTerminated(bytes32 _id) external view returns (bool);

    function depositBalance(address _token, uint _amount) external;

    function depositSecurity(bytes32 _id, uint _amount) external;

    function withdrawBalance(address _token, address _to, uint _amount) external;

    function withdrawSecurity(bytes32 _id, address _to, uint _amount) external;

    // ManagerFacet
    function isRegisteredToken(address _token) external view returns (bool);

    function getTemplateAddress() external view returns (address);

    function getBaseFee() external view returns (uint);

    function getProtocolIncome(address _token) external view returns (uint);

    function registerToken(address _token) external;

    function unregisterToken(address _token) external;

    function setTemplateAddress(address _addr) external;

    function setBaseFee(uint _baseFee) external;

    function setUserFeeDiscount(address _user, uint _discount) external;

    function withdrawProtocolIncome(address _token, address _to, uint _amount) external;

    function setAccountType(address _user, AccountType _type) external;

    function terminateByBusiness(bytes32 _id, uint _amount) external;

    function terminateByOwner(bytes32 _id, uint _amount) external;

    // OrderFacet
    function getPredictAddress(bytes32 _id) external view returns (address);

    function estimateServiceFee(uint _amount) external view returns (uint);

    function subscribe(bytes32 _id, address _token, address _buyer, address _seller) external;

    function settle(bytes32 _id, address _token, address _from, address _receiver) external;

    function billing(
        bytes32[] calldata _ids,
        uint[] calldata _amounts
    ) external;

}