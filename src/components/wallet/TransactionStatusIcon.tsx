import { SavedTransaction } from "../../types/custom"
import CheckCircleIconSm from "../../icons/CheckCircleIconSm"
import { COLORS } from "../../constants/theme"
import XCircleIconSm from "../../icons/XCircleIconSm"
import ClockIconSm from "../../icons/ClockIconSm"

const TransactionStatusIcon = ({
  transaction,
  size = 14,
}: {
  transaction: SavedTransaction
  size?: number
}) => {
  const { status } = transaction

  if (status === "pending") {
    return <ClockIconSm color={COLORS.gray[600]} height={size} width={size} />
  }

  if (status === "succeded") {
    return (
      <CheckCircleIconSm color={COLORS.green[600]} height={size} width={size} />
    )
  }

  if (status === "failed" || status === "dropped") {
    return <XCircleIconSm color={COLORS.rose[600]} height={size} width={size} />
  }

  return null
}

export default TransactionStatusIcon
