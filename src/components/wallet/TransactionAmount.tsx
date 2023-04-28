import { SavedTransaction } from "../../types/custom"
import { getTransactionSymbol } from "../../utils/helpers"
import TokenAmount from "../TokenAmount"

type TransactionAmountProps = {
  transaction: SavedTransaction
  hasSymbol?: boolean
}

export const TransactionAmount = ({
  transaction,
  hasSymbol,
}:TransactionAmountProps) => {
  if (transaction.type === "send" ) {
    return (
      <>
        -
        <TokenAmount
          amount={transaction.amount!}
          decimals={transaction.token?.decimals}
        ></TokenAmount>
        {hasSymbol && ` ${getTransactionSymbol(transaction)}`}
      </>
    )
  }

  if (transaction.type === "receive") {
    return (
      <>
        <TokenAmount
          amount={transaction.amount!}
          decimals={transaction.token?.decimals}
        />
        {hasSymbol && ` ${getTransactionSymbol(transaction)}`}
      </>
    )
  }

  if (transaction.type === "swap") {
    return (
      <>
        <TokenAmount
          amount={transaction.toAmount!}
          decimals={transaction.toToken?.decimals}
        />
        {hasSymbol && ` ${getTransactionSymbol(transaction)}`}
      </>
    )
  }

  return null;
}
