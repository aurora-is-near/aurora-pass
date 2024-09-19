import { Text } from "react-native"
import { format } from "date-fns"
import { SavedTransaction } from "../../types/custom"

const TransactionDate = ({
  transaction,
  className,
}: {
  transaction: SavedTransaction
  className?: string
}) => {
  if (!transaction.date) {
    return null
  }

  const formattedDate = format(new Date(transaction.date), "MMM dd, yyyy HH:mm")

  return <Text className={className}>{formattedDate}</Text>
}

export default TransactionDate
