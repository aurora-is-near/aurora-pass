import { Text } from "react-native"
import { SavedTransaction } from "../../types/custom"
import { getTransactionSymbol } from "../../utils/helpers"
import TokenAmount from "../TokenAmount"

const TransactionAmount = ({
  transaction,
  className,
}: {
  transaction: SavedTransaction
  className?: string
}) => {
  const symbol = getTransactionSymbol(transaction)
  const amount =
    transaction.type === "swap" ? transaction.toAmount : transaction.amount
  const sign = transaction.type === "send" ? "-" : ""

  if (!amount) {
    return null
  }

  return (
    <Text className={className}>
      {sign}
      <TokenAmount amount={amount} decimals={transaction.token?.decimals} />
      {symbol && ` ${symbol}`}
    </Text>
  )
}

export default TransactionAmount
