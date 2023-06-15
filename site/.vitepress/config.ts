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
            text: 'Common read',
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
          },
          {
            text: "ERC-20",
            collapsed: true,
            items: [
              {
                text: 'balanceOf',
                link: '/docs/functions/balanceOf'
              },
              {
                text: 'allowance',
                link: '/docs/functions/allowance'
              },
              {
                text: 'decimals',
                link: '/docs/functions/decimals'
              },
              {
                text: 'approve',
                link: '/docs/functions/approve'
              },
              {
                text: 'transfer',
                link: '/docs/functions/transfer'
              }
            ]
          }
        ]
      },
      {
        text: 'Events',
        items: [
          {
            text: 'Introduction',
            link: '/docs/events/Introduction'
          },
          {
            text: '监听所有事件',
            link: '/docs/events/listenAnyone'
          },
          {
            text: '监听单个事件',
            link: '/docs/events/listenSomeOne'
          },
          {
            text: 'Payment Events',
            collapsed: true,
            items:[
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
                text: 'TemplateAddressChanged',
                link: '/docs/events/TemplateAddressChanged'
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
                text: 'AccountTypeChanged',
                link: '/docs/events/AccountTypeChanged'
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
            text: 'ERC-20 Events',
            collapsed: true,
            items: [
              {
                text: 'Approval',
                link: '/docs/events/Approval'
              },
              {
                text: 'Transfer',
                link: '/docs/events/Transfer'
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
