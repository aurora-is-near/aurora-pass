import { SavedTransaction, TokenInfo, TokenTransfer } from "../types/custom"
import { EIP155_CHAINS } from "./EIP155Data"
import parseTxData, { ERC20_TRANSFER_SIGHASH } from "./parseTxData"
import { logger } from "../logger"
import { toError } from "./errors"
import { TokenListsType } from "../hooks/useBalances"
import formatIndexedTransaction from "./history/formatIndexedTransaction"
import parseAppTransaction from "./history/parseAppTransaction"
import parseInvolvedTransactions from "./history/parseInvolvedTransactions"
import { ExplorerData } from "./history/explorerTypes"

// Update the transactions object with explorer data.
export const updateTransactionsEvmData = async ({
  wallet,
  transactions,
  explorerData,
  tokenLists,
}: {
  wallet: string
  transactions: SavedTransaction[]
  explorerData: ExplorerData
  tokenLists?: TokenListsType
}) => {
  const { fromToTxs, fromToInternal, ftEvents, chainId } = explorerData
  try {
    if (!fromToTxs || !fromToInternal || !ftEvents) {
      throw new Error(`Explorer data not available for chain: ${chainId}`)
    }
    const chain = EIP155_CHAINS[chainId]
    const nativeCurrency = {
      address: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
      ...chain.nativeCurrency,
    }

    // eslint-disable-next-line no-restricted-syntax
    for (const tx of fromToTxs) {
      const to = tx.to.toLowerCase()
      const from = tx.from.toLowerCase()
      const localTransaction = transactions.find(
        (localTx) => localTx.hash === tx.hash
      )
      if (localTransaction && localTransaction.type !== "dapp") {
        // NOTE: the transaction was already processed to a send/receive/swap.
        // If processed again with fewer events it would be converted to the wrong type.
        // There is still a small chance that a tx is parsed to the wrong type in case of
        // missing event data (for example a send instead of a swap).
        // eslint-disable-next-line no-continue
        continue
      }
      if (to === wallet && tx.value !== "0") {
        // Receive native currency
        const tokenTransfers: TokenTransfer[] = [
          {
            token: nativeCurrency,
            amount: tx.value,
            from: tx.from,
            to: tx.to,
          },
        ]
        const txType = from === wallet ? "send" : "receive"
        if (!localTransaction) {
          transactions.push(
            formatIndexedTransaction({
              type: txType,
              tx,
              tokenTransfers,
              chainId: chain.chainId,
            })
          )
        } else {
          localTransaction.type = txType
          localTransaction.sender = tx.from
          localTransaction.tokenTransfers = tokenTransfers
        }
      } else if (from === wallet && tx.input === "0x") {
        // Simple send native currency
        const tokenTransfers: TokenTransfer[] = [
          {
            token: nativeCurrency,
            amount: tx.value,
            from: tx.from,
            to: tx.to,
          },
        ]
        if (!localTransaction) {
          transactions.push(
            formatIndexedTransaction({
              type: "send",
              tx,
              tokenTransfers,
              chainId: chain.chainId,
            })
          )
        } else {
          localTransaction.type = "send"
          localTransaction.sender = tx.from
          localTransaction.tokenTransfers = tokenTransfers
        }
      } else if (from === wallet) {
        // Other transactions (ERC20, dapp interactions)
        let parsedData
        if (
          !localTransaction?.parsedData &&
          tx.to?.length &&
          !localTransaction?.tokenTransfers
        ) {
          // NOTE: querying the abi in explorer for every tx is slow and contracts are not regularly verified
          // so we only query it when the indexed data (tokenTransfers) hasn't been processed yet.
          // To update the parsedData later, user can clear the transaction history.
          try {
            parsedData = await parseTxData(
              { to: tx.to, data: tx.input, value: tx.value },
              chainId
            )
          } catch (error) {}
        }
        if (parsedData && localTransaction) {
          localTransaction.parsedData = parsedData
        }
        if (!parsedData && localTransaction?.parsedData) {
          parsedData = localTransaction.parsedData
        }
        const txErc20Events = ftEvents.filter(
          (e) => e.hash === (tx.nearHash ?? tx.hash)
        )
        if (
          txErc20Events.length === 1 &&
          tx.input.startsWith(ERC20_TRANSFER_SIGHASH)
        ) {
          // Simple send ERC-20
          const event = txErc20Events[0]
          const token: TokenInfo = {
            address: event.contractAddress,
            symbol: event.tokenSymbol,
            name: event.tokenName,
            decimals: +event.tokenDecimal,
            logoURI: "",
          }
          const tokenTransfers: TokenTransfer[] = [
            {
              token,
              amount: event.value,
              from: event.from,
              to: event.to,
            },
          ]
          if (!localTransaction) {
            transactions.push(
              formatIndexedTransaction({
                type: "send",
                tx,
                tokenTransfers,
                parsedData,
                chainId: chain.chainId,
              })
            )
          } else {
            localTransaction.type = "send"
            localTransaction.sender = event.from
            localTransaction.tokenTransfers = tokenTransfers
          }
        } else {
          // Swaps, apps, near transactions
          parseAppTransaction({
            transactions,
            tx,
            chainId: chain.chainId,
            nativeCurrency,
            parsedData,
            tokenLists,
            localTransaction,
            wallet,
            txErc20Events,
            fromToInternal,
          })
        }
      }
    }
    // Transactions involving the wallet with sent or received tokens but not initiated by the wallet.
    parseInvolvedTransactions({
      transactions,
      chainId: chain.chainId,
      nativeCurrency,
      wallet,
      fromToTxs,
      ftEvents,
      fromToInternal,
    })
  } catch (error) {
    // NOTE: catch the error and continue sync of other chains.
    logger.error(
      `Failed to update chain ${chainId} indexed data from explorer: ${
        toError(error).message
      }`
    )
  }
}
