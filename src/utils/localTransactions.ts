import { BigNumber, providers } from "ethers"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SavedTransaction, WalletTransaction } from "../types/custom"
import {
  CHAIN_TRANSACTIONS_SYNC_INFO,
  LAST_SYNC_TXS_TIME,
  TRANSACTIONS,
  TRANSACTIONS_CHUNK_SIZE,
} from "./constants"
import { featureFlags } from "../feature-flags"
import { AURORA_CHAINS, EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import {
  NearExplorerData,
  updateTransactionsNearData,
} from "./updateTransactionsNearData"
import { TokenListsType } from "../hooks/useBalances"
import { logger } from "../logger"
import { toError } from "./errors"
import {
  ExplorerData,
  ExplorerFtEvent,
  ExplorerTx,
  InternalExplorerTx,
} from "./history/explorerTypes"
import { updateTransactionsEvmData } from "./updateTransactionsEvmData"

export const saveTransaction = async (transaction: SavedTransaction) => {
  const transactions = await getTransactions()

  const allTransactions = [...transactions, transaction]

  await saveTransactions(allTransactions)
}

export const deleteTransactions = async () => {
  await AsyncStorage.removeItem(TRANSACTIONS)
  let chunk = 0
  while (true) {
    const transactionChunk: SavedTransaction[] = JSON.parse(
      (await AsyncStorage.getItem(`${TRANSACTIONS}_${chunk}`)) ?? "[]"
    )
    if (transactionChunk.length > 0) {
      await AsyncStorage.removeItem(`${TRANSACTIONS}_${chunk}`)
    } else {
      break
    }
    chunk++
  }
  await AsyncStorage.removeItem(LAST_SYNC_TXS_TIME)
  await AsyncStorage.removeItem(CHAIN_TRANSACTIONS_SYNC_INFO)
}

export const checkTransactionsStatus = async () => {
  let transactions = await getTransactions()
  transactions = await Promise.all(
    transactions.map(async (transaction) => {
      const tx = transaction.tx as WalletTransaction
      if (transaction.status !== "pending" || !tx.from) {
        return transaction
      }
      const provider = new providers.JsonRpcProvider(
        EIP155_CHAINS[`eip155:${transaction.tx.chainId}` as TEIP155Chain].rpc
      )
      const nonce = await provider.getTransactionCount(tx.from)
      if (nonce <= tx.nonce) {
        return transaction
      }
      const receipt = await provider.getTransactionReceipt(transaction.hash)
      if (!receipt && nonce > tx.nonce + 1) {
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
  await saveTransactions(transactions)
  return transactions
}

export const syncTransactionsIndexedData = async ({
  walletAddress,
  tokenLists,
}: {
  walletAddress: string
  tokenLists: TokenListsType
}) => {
  const wallet = walletAddress.toLowerCase()
  const explorerChainData: (ExplorerData | NearExplorerData)[] =
    await Promise.all(
      AURORA_CHAINS.map(async (chainId) => {
        const chain = EIP155_CHAINS[chainId]
        try {
          if (chainId === "eip155:398" || chainId === "eip155:397") {
            const nearblocksApi = `https://api${
              chainId === "eip155:397" ? "" : "-testnet"
            }.nearblocks.io`
            let cursor
            const perPage = 25
            const allTxns = []
            let afterDate // YYYY-MM-DD
            const lastSyncBlockTimestamp = await getTransactionsSyncInfo(
              chainId
            )
            if (lastSyncBlockTimestamp) {
              const date = new Date(Number(lastSyncBlockTimestamp) / 1e6)
              date.setDate(date.getDate() - 1)
              ;[afterDate] = date.toISOString().split("T")
            }
            while (true) {
              // NOTE: on 1st sync get all txns starting from the latest ones until rate limit is reached.
              // kitwallet provides 150 requests per minute per user ip.
              const result: any = await fetch(
                `${nearblocksApi}/v1/kitwallet/account/${wallet}/receipts?order=desc&per_page=${perPage}${
                  cursor ? `&cursor=${cursor}` : ""
                }${afterDate ? `&after_date=${afterDate}` : ""}`,
                { method: "GET" }
              )
              const resultJson: {
                txns?: any
                cursor?: number
                message?: string
              } = await result.json()
              const {
                txns,
                cursor: nextCursor,
              }: { txns?: any[]; cursor?: number } = resultJson
              if (txns?.length) {
                allTxns.push(...txns)
              }
              if (!nextCursor) {
                break
              } else {
                cursor = nextCursor
              }
            }
            if (allTxns.length) {
              await saveTransactionsSyncInfo({
                chainId,
                info: allTxns[0].block_timestamp,
              })
            }
            const nearReceipts = allTxns.filter(
              (tx) => tx.predecessor_account_id !== "system"
            )
            const nep141Events = []
            cursor = undefined
            while (true) {
              // NOTE: on 1st sync get all txns starting from the latest ones until rate limit is reached.
              // kitwallet provides 150 requests per minute per user ip.
              const result: any = await fetch(
                `${nearblocksApi}/v1/account/${wallet}/ft-txns?order=desc&per_page=${perPage}${
                  cursor ? `&cursor=${cursor}` : ""
                }${afterDate ? `&after_date=${afterDate}` : ""}`,
                { method: "GET" }
              )
              const resultJson: {
                txns?: any
                cursor?: number
                message?: string
              } = await result.json()
              const {
                txns,
                cursor: nextCursor,
              }: { txns?: any[]; cursor?: number } = resultJson
              if (txns?.length) {
                nep141Events.push(...txns)
              }
              if (!nextCursor) {
                break
              } else {
                cursor = nextCursor
              }
            }
            const ftEvents = nep141Events
              .filter((e) => e.cause === "TRANSFER")
              .map((e) => ({
                to:
                  e.delta_amount[0] === "-"
                    ? e.involved_account_id
                    : e.affected_account_id,
                from:
                  e.delta_amount[0] === "-"
                    ? e.affected_account_id
                    : e.involved_account_id,
                input: "",
                value:
                  e.delta_amount[0] === "-"
                    ? e.delta_amount.slice(1)
                    : e.delta_amount,
                hash: e.transaction_hash,
                timeStamp: BigNumber.from(e.block_timestamp)
                  .div(1e9)
                  .toString(),
                contractAddress: e.ft.contract,
                tokenDecimal: e.ft.decimals,
                tokenName: e.ft.name,
                tokenSymbol: e.ft.symbol,
              }))
            return {
              chainId,
              nearReceipts,
              ftEvents,
            }
          } else {
            // All wallet transaction where from or to is the wallet.
            const fromToResult = await fetch(
              `${chain.explorer}/api?module=account&action=txlist&address=${wallet}&sort=desc`,
              { method: "GET" }
            )
            const { result: fromToTxs }: { result: ExplorerTx[] } =
              await fromToResult.json()

            // All internal transactions where from or to is the wallet. Since the wallet is EOA, this should only return results where to is the wallet (received ETH)
            const fromToInternalResult = await fetch(
              `${chain.explorer}/api?module=account&action=txlistinternal&address=${wallet}&sort=desc`,
              { method: "GET" }
            )
            const { result: fromToInternal }: { result: InternalExplorerTx[] } =
              await fromToInternalResult.json()

            // All ERC-20 transfers: some happened within fromToTxs transactions.
            const erc20Results = await fetch(
              `${chain.explorer}/api?module=account&action=tokentx&address=${wallet}&sort=desc`,
              { method: "GET" }
            )
            const { result: ftEvents }: { result: ExplorerFtEvent[] } =
              await erc20Results.json()

            return {
              chainId,
              fromToTxs,
              fromToInternal,
              ftEvents,
            }
          }
        } catch (error) {
          logger.error(
            `Failed to query chain ${chainId} explorer data: ${
              toError(error).message
            }`
          )
          return {
            chainId,
            fromToTxs: null,
            fromToInternal: null,
            ftEvents: null,
          }
        }
      })
    )
  const transactions = await getTransactions()
  // eslint-disable-next-line no-restricted-syntax
  for (const explorerData of explorerChainData) {
    if (
      explorerData.chainId === "eip155:398" ||
      explorerData.chainId === "eip155:397"
    ) {
      await updateTransactionsNearData({
        wallet,
        transactions,
        explorerData: explorerData as NearExplorerData,
        tokenLists,
      })
    } else {
      await updateTransactionsEvmData({
        wallet,
        transactions,
        explorerData: explorerData as ExplorerData,
      })
    }
  }
  await saveTransactions(transactions)
  return transactions
}

export const saveTransactions = async (transactions: SavedTransaction[]) => {
  const chunkCount =
    Math.floor(transactions.length / TRANSACTIONS_CHUNK_SIZE) + 1
  for (let chunk = 0; chunk < chunkCount; chunk++) {
    await AsyncStorage.setItem(
      `${TRANSACTIONS}_${chunk}`,
      JSON.stringify(
        transactions.slice(
          chunk * TRANSACTIONS_CHUNK_SIZE,
          chunk === chunkCount - 1
            ? transactions.length
            : (chunk + 1) * TRANSACTIONS_CHUNK_SIZE
        )
      )
    )
  }
}

export const getTransactionsSyncInfo = async (
  chainId: TEIP155Chain
): Promise<string> => {
  const chainTransactionsSyncHeight = JSON.parse(
    (await AsyncStorage.getItem(CHAIN_TRANSACTIONS_SYNC_INFO)) ?? "{}"
  )
  return chainTransactionsSyncHeight[chainId]
}

export const saveTransactionsSyncInfo = async ({
  chainId,
  info,
}: {
  chainId: TEIP155Chain
  info: string
}) => {
  const chainTransactionsSyncInfo = JSON.parse(
    (await AsyncStorage.getItem(CHAIN_TRANSACTIONS_SYNC_INFO)) ?? "{}"
  )
  await AsyncStorage.setItem(
    CHAIN_TRANSACTIONS_SYNC_INFO,
    JSON.stringify({
      ...chainTransactionsSyncInfo,
      [chainId]: info,
    })
  )
}

export const getTransactions = async (): Promise<SavedTransaction[]> => {
  const transactions: SavedTransaction[] = []
  let chunk = 0
  while (true) {
    const transactionChunk: SavedTransaction[] = JSON.parse(
      (await AsyncStorage.getItem(`${TRANSACTIONS}_${chunk}`)) ?? "[]"
    )
    transactions.push(...transactionChunk)
    if (transactionChunk.length < TRANSACTIONS_CHUNK_SIZE) {
      break
    }
    chunk++
  }
  if (transactions.length === 0) {
    // NOTE: get legacy transactions because they haven't yet been saved to the chunck format.
    transactions.push(
      ...JSON.parse((await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]")
    )
  }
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
