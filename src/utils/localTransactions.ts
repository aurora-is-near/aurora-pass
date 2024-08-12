import { providers } from "ethers"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SavedTransaction, WalletTransaction } from "../types/custom"
import { TRANSACTIONS } from "./constants"
import { featureFlags } from "../feature-flags"
import { EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"

export const saveTransaction = async (transaction: SavedTransaction) => {
  const transactions = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )

  const allTransactions = [...transactions, transaction]

  await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(allTransactions))
}

export const deleteTransactions = async () => {
  await AsyncStorage.removeItem(TRANSACTIONS)
}

export const checkTransactionsStatus = async () => {
  let transactions: SavedTransaction[] = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  let updated = false
  transactions = await Promise.all(
    transactions.map(async (transaction) => {
      if (transaction.status !== "pending") {
        return transaction
      }
      const provider = new providers.JsonRpcProvider(
        EIP155_CHAINS[`eip155:${transaction.tx.chainId}` as TEIP155Chain].rpc
      )
      const nonce = await provider.getTransactionCount(transaction.tx.from)
      if (nonce <= transaction.tx.nonce) {
        return transaction
      }
      updated = true
      const receipt = await provider.getTransactionReceipt(transaction.hash)
      if (!receipt && nonce > transaction.tx.nonce + 1) {
        // Aurora rpc infra doens't guaranty that a mined nonce will have its tx receipt available.
        // We keep the transaction as pending until we are sure the tx is dropped (tx is replaced and new tx executed on top).
        return { ...transaction, status: "dropped" }
      } else if (!receipt) {
        return transaction
      }
      return {
        ...transaction,
        status: receipt.status ? "succeded" : "failed",
      }
    })
  )
  if (updated) {
    await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(transactions))
  }
}

export const getTransactions = async (): Promise<SavedTransaction[]> => {
  const transactions: SavedTransaction[] = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  checkTransactionsStatus()

  if (!featureFlags.getAsBoolean("example_transactions")) {
    return transactions
  }

  const exampleTransactions: SavedTransaction[] = [
    {
      hash: "0x1",
      type: "swap",
      fromToken: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      fromAmount: "",
      toToken: {
        symbol: "ETH",
        address: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toAmount: "543200000000000000",
      status: "failed",
      date: new Date("01-05-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x2",
      type: "send",
      token: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      amount: "1000000000000000000000",
      recipient: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
      status: "succeded",
      date: new Date("01-03-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x3",
      type: "swap",
      fromAmount: "",
      fromToken: {
        symbol: "ETH",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toToken: {
        symbol: "AURORA",
        address: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toAmount: "100432000000000000000",
      status: "succeded",
      date: new Date("01-04-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x4",
      type: "receive",
      token: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      amount: "500000000000000000000",
      status: "succeded",
      date: new Date("01-02-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x5",
      type: "dapp",
      status: "succeded",
      date: new Date("01-01-2024").toISOString(),
      tx: {
        chainId: 1313161556,
        to: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
        nonce: 5,
      } as WalletTransaction,
      dappName: "Web2 app name",
      dappUrl: "https://web2.com",
      dappIcon:
        "https://rainbow-bridge-next-testnet-git-pa-wc-v2-auroraisnear.vercel.app/static/apple-icon-180x180.png",
    },
  ]

  return [...exampleTransactions, ...transactions]
}

export const getTransaction = async (hash: string) => {
  const transactions = await getTransactions()

  return transactions.find((transaction) => transaction.hash === hash)
}
