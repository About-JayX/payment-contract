// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

enum AccountType {
    Personal,
    Business
}

// user account
struct Account {
    AccountType accountType;
    uint balance;
    uint feeDiscount;
}

struct Service {
    bool terminated;
    address buyer;
    address seller;
    uint security;
    uint lastConsume;
}