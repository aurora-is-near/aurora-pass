import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedTransaction, WalletTransaction } from '../types/custom';
import { TRANSACTIONS } from './constants';

export const saveTransaction = async (transaction: SavedTransaction) => {
  const transactions = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? '[]',
  );

  const allTransactions = [...transactions, transaction];

  await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(allTransactions));
};

export const deleteTransactions = async () => {
  await AsyncStorage.removeItem(TRANSACTIONS);
};

export const getTransactions = async (): Promise<SavedTransaction[]> => {
  const transactions = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? '[]',
  );

  const exampleTransactions: SavedTransaction[] = [
    {
      hash: '0x1',
      type: 'swap',
      fromToken: {
        symbol: 'AURORA',
        address: '',
        name: '',
        decimals: 18,
        logoURI: '',
      },
      fromAmount: '',
      toToken: {
        symbol: 'ETH',
        address:
          '0x146404dad847b163df5e8d62146aa793a48013712f16bd9c7696958d4eb4921d',
        name: '',
        decimals: 18,
        logoURI: '',
      },
      toAmount: '543200000000000000',
      status: 'failed',
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: '0x2',
      type: 'send',
      token: {
        symbol: 'AURORA',
        address: '',
        name: '',
        decimals: 18,
        logoURI: '',
      },
      amount: '1000000000000000000000',
      status: 'succeded',
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: '0x3',
      type: 'swap',
      fromAmount: '',
      fromToken: {
        symbol: 'ETH',
        address: '',
        name: '',
        decimals: 18,
        logoURI: '',
      },
      toToken: {
        symbol: 'AURORA',
        address:
          '0x592684f1998db796cd93a7d7a923b282ae09aa66c16f5851a0e7554e3fcf1ad0',
        name: '',
        decimals: 18,
        logoURI: '',
      },
      toAmount: '100432000000000000000',
      status: 'succeded',
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: '0x4',
      type: 'receive',
      token: {
        symbol: 'AURORA',
        address: '',
        name: '',
        decimals: 18,
        logoURI: '',
      },
      amount: '500000000000000000000',
      status: 'succeded',
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: '0x5',
      type: 'dapp',
      status: 'succeded',
      date: new Date().toISOString(),
      tx: { to: '0x5' } as WalletTransaction,
      dappName: 'Web2 app name',
      dappUrl: 'https://web2.com',
      dappIcon:
        'https://rainbow-bridge-next-testnet-git-pa-wc-v2-auroraisnear.vercel.app/static/apple-icon-180x180.png',
    },
  ];

  return [...exampleTransactions, ...transactions];
};

export const getTransaction = async (hash: string) => {
  const transactions = await getTransactions();

  return transactions.find((transaction) => transaction.hash === hash);
};
