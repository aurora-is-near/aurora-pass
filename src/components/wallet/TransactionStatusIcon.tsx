import { SavedTransaction } from "../../types/custom"
import CheckCircleIconSm from "../../icons/CheckCircleIconSm"
import useTheme from "../../hooks/useTheme"
import XCircleIconSm from "../../icons/XCircleIconSm"
import ClockIconSm from "../../icons/ClockIconSm"

const TransactionStatusIcon = ({
  transaction,
  size = 14,
}: {
  transaction: SavedTransaction
  size?: number
}) => {
  const { colors } = useTheme()
  const { status } = transaction

  if (status === "pending") {
    return <ClockIconSm color={colors.gray[600]} height={size} width={size} />
  }

  if (status === "succeded") {
    return (
      <CheckCircleIconSm color={colors.green[600]} height={size} width={size} />
    )
  }

  if (status === "failed" || status === "dropped") {
    return <XCircleIconSm color={colors.rose[600]} height={size} width={size} />
  }

  return null
}

export default TransactionStatusIcon
