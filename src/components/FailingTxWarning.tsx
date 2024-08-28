import { Text, View } from "react-native"
import InfoIconSmall from "../icons/InfoIconSmall"

const FailingTxWarning = ({ message }: { message: string }) => (
  <View className="flex-row px-4 py-2 bg-rose-100 rounded-xl">
    <InfoIconSmall height={20} width={20} color="#FB7185" />
    <Text className="ml-2 text-sm leading-4 text-rose-900 font-sans-medium">
      {message}
    </Text>
  </View>
)

export default FailingTxWarning
