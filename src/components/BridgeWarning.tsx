import { Text, View } from "react-native"

const BridgeWarning = () => (
  <View className="p-4 bg-orange-100 rounded-xl">
    <Text className="text-xs leading-4 text-slate-900 font-sans-medium">
      Aurora Pass can only interact with the Aurora Networks and the NEAR
      Protocol.
    </Text>
    <Text className="mt-1 font-sans text-xs leading-4 text-slate-500">
      Do not bridge assets to your wallet address on Ethereum or other L2s
      unless you also control the address with a compatible wallet.
    </Text>
  </View>
)

export default BridgeWarning
