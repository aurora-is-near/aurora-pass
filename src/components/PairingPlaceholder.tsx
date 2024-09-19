import { View } from "react-native"
import { COLORS } from "../constants/theme"
import PlusIcon from "../icons/PlusIcon"

const PairingPlaceholder = () => (
  <View className="items-center">
    <View className="items-center justify-center w-16 h-16 border-2 border-dashed rounded-2xl border-slate-200">
      <PlusIcon height={28} width={28} color={COLORS.slate[400]} />
    </View>
    <View className="w-8 h-2 rounded-full bg-slate-200 mt-2.5 mb-0.5" />
  </View>
)

export default PairingPlaceholder
