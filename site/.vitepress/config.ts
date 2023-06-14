import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Payment contracts docs",
  description: "Payment gateway contracts develop docs",
  base: "/docs/",
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' }
    ],

    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Getting Started', link: '/docs/getting-started' },
          { text: 'Frontend setup', link: '/docs/frontend-setup' },
          { text: 'Backend setup', link: '/docs/backend-setup' }
        ]
      },
      {
        text: 'Functions',
        items: [
          {
            text: 'Generic read',
            collapsed: true,
            items: [
              {
                text: 'getAccountType',
                link: '/docs/functions/getAccountType'
              },
              {
                text: 'getUserAccount',
                link: '/docs/functions/getUserAccount'
              },
              {
                text: 'getService',
                link: '/docs/functions/getService'
              },
              {
                text: 'getWithdrawSecurityQuota',
                link: '/docs/functions/getWithdrawSecurityQuota'
              },
              {
                text: 'getUSDTAddress',
                link: '/docs/functions/getUSDTAddress'
              },
              {
                text: 'getTemplateAddress',
                link: '/docs/functions/getTemplateAddress'
              },
              {
                text: 'getBaseFee',
                link: '/docs/functions/getBaseFee'
              },
              {
                text: 'getServiceIncome',
                link: '/docs/functions/getServiceIncome'
              },
              {
                text: 'getPredictAddress',
                link: '/docs/functions/getPredictAddress'
              },
              {
                text: 'estimateServiceFee',
                link: '/docs/functions/estimateServiceFee'
              }
            ]
          },
          {
            text: 'User',
            collapsed: true,
            items: [
              {
                text: 'depositBalance',
                link: '/docs/functions/depositBalance'
              },
              {
                text: 'depositSecurity',
                link: '/docs/functions/depositSecurity'
              },
              {
                text: 'withdrawBalance',
                link: '/docs/functions/withdrawBalance'
              },
              {
                text: 'withdrawSecurity',
                link: '/docs/functions/withdrawSecurity'
              }
            ]
          },
          {
            text: 'Business',
            collapsed: true,
            items: [
              {
                text: 'terminateByBusiness',
                link: '/docs/functions/terminateByBusiness'
              }
            ]
          },
          {
            text: "Owner",
            collapsed: true,
            items: [
              {
                text: 'setUSDTAddress',
                link: '/docs/functions/setUSDTAddress'
              },
              {
                text: 'setTemplateAddress',
                link: '/docs/functions/setTemplateAddress'
              },
              {
                text: 'setBaseFee',
                link: '/docs/functions/setBaseFee'
              },
              {
                text: 'setUserFeeDiscount',
                link: '/docs/functions/setUserFeeDiscount'
              },
              {
                text: 'withdrawServiceIncome',
                link: '/docs/functions/withdrawServiceIncome'
              },
              {
                text: 'setAccountType',
                link: '/docs/functions/setAccountType'
              },
              {
                text: 'terminateByOwner',
                link: '/docs/functions/terminateByOwner'
              },
              {
                text: 'subscribe',
                link: '/docs/functions/subscribe'
              },
              {
                text: 'settle',
                link: '/docs/functions/settle'
              },
              {
                text: 'billing',
                link: '/docs/functions/billing'
              }
            ]
          }
        ]
      },
      {
        text: 'Structs',
        items: [
          {
            text: 'AccountType',
            link: '/docs/structs/AccountType'
          },
          {
            text: 'Account',
            link: '/docs/structs/Account'
          },
          {
            text: 'Service',
            link: '/docs/structs/Service'
          }
        ]
      },
      {
        text: 'Events',
        collapsed: true,
        items: [
          {
            text: 'BaseFeeChanged',
            link: '/docs/events/BaseFeeChanged'
          },
          {
            text: 'FeeDiscountChanged',
            link: '/docs/events/FeeDiscountChanged'
          },
          {
            text: 'CurrencyAddressChanged',
            link: '/docs/events/CurrencyAddressChanged'
          },
          {
            text: 'TemaplateAddressChanged',
            link: '/docs/events/TemaplateAddressChanged'
          },
          {
            text: 'DepositBalance',
            link: '/docs/events/DepositBalance'
          },
          {
            text: 'DepositSecurity',
            link: '/docs/events/DepositSecurity'
          },
          {
            text: 'WithdrawServiceIncome',
            link: '/docs/events/WithdrawServiceIncome'
          },
          {
            text: 'WithdrawBalance',
            link: '/docs/events/WithdrawBalance'
          },
          {
            text: 'WithdrawSecurity',
            link: '/docs/events/WithdrawSecurity'
          },
          {
            text: 'AccountTypeChange',
            link: '/docs/events/AccountTypeChange'
          },
          {
            text: 'SubscribeService',
            link: '/docs/events/SubscribeService'
          },
          {
            text: 'TerminateService',
            link: '/docs/events/TerminateService'
          },
          {
            text: 'OneTimePayment',
            link: '/docs/events/OneTimePayment'
          },
          {
            text: 'SubscriptionBilling',
            link: '/docs/events/SubscriptionBilling'
          }
        ]
      },
      {
        text: 'Errors',
        collapsed: true,
        items: [
          {
            text: 'AddressIsZero',
            link: '/docs/errors/AddressIsZero'
          },
          {
            text: 'InvalidAmount',
            link: '/docs/errors/InvalidAmount'
          },
          {
            text: 'InvalidBaseFee',
            link: '/docs/errors/InvalidBaseFee'
          },
          {
            text: 'InvalidFeeDiscount',
            link: '/docs/errors/InvalidFeeDiscount'
          },
          {
            text: 'InvalidServiceID',
            link: '/docs/errors/InvalidServiceID'
          },
          {
            text: 'UnauthService',
            link: '/docs/errors/UnauthService'
          },
          {
            text: 'ArrayMismatch',
            link: '/docs/errors/ArrayMismatch'
          },
          {
            text: 'AccountTypeLimit',
            link: '/docs/errors/AccountTypeLimit'
          },
          {
            text: 'ServiceTerminated',
            link: '/docs/errors/ServiceTerminated'
          },
          {
            text: 'InsufficientBalance',
            link: '/docs/errors/InsufficientBalance'
          },
          {
            text: 'NotRoleAuthorizedError',
            link: '/docs/errors/NotRoleAuthorizedError'
          }
        ]
      },
      {
        text: 'ABI',
        items: [
          {
            text: 'Payment',
            link: '/docs/abi/payment'
          },
          {
            text: 'USDT',
            link: '/docs/abi/usdt'
          }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ]
  }
})
