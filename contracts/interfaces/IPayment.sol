// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import "@openzeppelin/contracts/access/IAccessControl.sol";
import "./IDiamondCut.sol";
import "../libraries/Structs.sol";

interface IPayment is IAccessControl, IDiamondCut {

    error InvalidAmount();
    error InvalidToken();
    error InvalidBaseFee();
    error InvalidFeeDiscount();
    error InvalidID();
    error InvalidSubscription();
    error ArrayMismatch();
    error AddressIsZero();
    error SubIsTerminate();
    error InsufSubBalance(bytes32 id);
    error InsufSubDeposit(bytes32 id);
    error InsufProtocolIncome();
    error InsufBalance();
    error NotRoleAuthorizedError(bytes32, address user);

    event DepositBalance(address indexed caller, address indexed token, uint amount);
    event WithdrawBalance(address indexed caller, address indexed token, address indexed to, uint amount);
    event IncreaseSubDeposit(address indexed caller, address token, uint amount, bytes32 id);
    event IncreaseSubBalance(address indexed caller, address token, uint amount, bytes32 id);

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

    event SubEstablished(bytes32 indexed id, address buyer, address seller, address token, uint deposit, uint balance);
    event SettlementAssets(bytes32 indexed id, address payer, address receiver, address token, uint amount, uint fee);
    event SubscriptionBilling(bytes32[] ids, uint[] amounts, uint[] fees);
  
    // AccountFacet
    function getTokenBalance(address _user, address _token) external view returns (uint);

    function getTokensBalance(address _user, address[] calldata _tokens) external view returns (uint[] memory);

    function getUserFeeDiscount(address _user) external view returns (uint);

    function getSubscription(bytes32 _id) external view returns (Subscription memory);

    function isTerminated(bytes32 _id) external view returns (bool);

    function depositBalance(address _token, uint _amount) external;

    function withdrawBalance(address _token, address _to, uint _amount) external;

    function increaseSubDeposit(bytes32 _id, uint _amount) external;

    function increaseSubBalance(bytes32 _id, uint _amount) external;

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

    function terminate(bytes32 _id, uint _deposit, uint _amount) external;

    // OrderFacet
    function getPredictAddress(bytes32 _id) external view returns (address);

    function estimateServiceFee(uint _amount) external view returns (uint);

    function subscribe(bytes32 _id, address _token, address _buyer, address _seller, uint _deposit, uint _balance) external;

    function settle(bytes32 _id, address _token, address _from, address _receiver) external;

    function billing(
        bytes32[] calldata _ids,
        uint[] calldata _amounts
    ) external;

}