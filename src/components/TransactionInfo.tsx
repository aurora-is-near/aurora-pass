import clsx from "clsx"
import { Text, View } from "react-native"

const TransactionInfo = ({
  title,
  children,
  direction = "row",
}: {
  title: string
  children: string
  direction?: "row" | "column"
}) => (
  <View
    className={clsx(
      "w-full gap-2.5",
      direction === "row" && "flex-row items-center justify-between"
    )}
  >
    <Text className="text-sm leading-none font-sans-medium text-slate-500">
      {title}
    </Text>
    <Text
      className={clsx(
        "text-sm leading-none font-sans-medium text-slate-900",
        direction === "row" && "text-right"
      )}
    >
      {children}
    </Text>
  </View>
)

export default TransactionInfo
