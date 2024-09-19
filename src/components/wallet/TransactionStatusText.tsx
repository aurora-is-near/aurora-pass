import { Text } from "react-native"
import { SavedTransaction } from "../../types/custom"
import { capitalizeFirstLetter, midTruncate } from "../../utils/helpers"

type TransactionStatusTextProps = {
  transaction: SavedTransaction
  alwaysShowStatus?: boolean
  className?: string
}

const TransactionStatusText = ({
  transaction,
  alwaysShowStatus = false,
  className,
}: TransactionStatusTextProps) => {
  if (["pending", "failed", "dropped"].includes(transaction.status)) {
    return (
      <Text className={className}>
        {capitalizeFirstLetter(transaction.status)}
      </Text>
    )
  }

  if (transaction.status === "succeded") {
    if (alwaysShowStatus) {
      return <Text className={className}>Success</Text>
    }

    if (transaction.type === "send") {
      return (
        <Text className={className}>
          To: {midTruncate(transaction.recipient)}
        </Text>
      )
    }

    if (transaction.type === "receive") {
      return (
        <Text className={className}>
          From: {midTruncate(transaction.sender)}
        </Text>
      )
    }

    return <Text className={className}>Success</Text>
  }

  return null
}

export default TransactionStatusText
