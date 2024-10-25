import { View } from "react-native"
import useTheme from "../hooks/useTheme"
import PlusIcon from "../icons/PlusIcon"

const PairingPlaceholder = () => {
  const theme = useTheme()

  return (
    <View className="items-center">
      <View className="items-center justify-center w-16 h-16 border-2 border-dashed rounded-2xl border-slate-200">
        <PlusIcon height={28} width={28} color={theme.colors.slate[400]} />
      </View>
      <View className="w-8 h-2 rounded-full bg-slate-200 mt-2.5 mb-0.5" />
    </View>
  )
}
export default PairingPlaceholder
