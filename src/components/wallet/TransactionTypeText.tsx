import { Text, View } from "react-native"
import { SavedTransaction, WalletTransaction } from "../../types/custom"
import { capitalizeFirstLetter } from "../../utils/helpers"

const TransactionTypeText = ({
  transaction,
  className,
}: {
  transaction: SavedTransaction
  className?: string
}) => (
  <View className="flex-row items-center justify-center">
    {transaction.type === "swap" ? (
      <>
        <Text className={className}>{`${transaction.fromToken?.symbol} `}</Text>
        <Text className={className}>{"\u279E"}</Text>
        <Text className={className}>{` ${transaction.toToken?.symbol}`}</Text>
      </>
    ) : transaction.type === "send" || transaction.type === "receive" ? (
      <Text className={className}>
        {`${capitalizeFirstLetter(transaction.type)} ${
          transaction.token?.symbol
        }`}
      </Text>
    ) : (
      <Text className={className}>
        {transaction.dappName ?? "App"}:{" "}
        {transaction.parsedData?.nearFunctionName ??
          transaction.parsedData?.name ??
          ((transaction.tx as WalletTransaction).from
            ? (transaction.tx as WalletTransaction).to
              ? "function call"
              : "deploy contract"
            : "received tokens")}
      </Text>
    )}
  </View>
)

export default TransactionTypeText
