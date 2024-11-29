import { View } from "react-native"
import { findChainDetails } from "../utils/helpers"

const ChainIcon = ({ chainId }: { chainId: string | number }) => {
  const chainDetails = findChainDetails(chainId)

  const { icon: Icon } = chainDetails || {}

  if (!Icon) {
    return null
  }

  return (
    <View className="bg-gray-300 border-2 border-white rounded-full size-full overflow-hidden">
      <Icon className="size-full" />
    </View>
  )
}

export default ChainIcon
