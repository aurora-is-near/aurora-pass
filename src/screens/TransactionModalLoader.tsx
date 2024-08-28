import { View } from "react-native"
import Animated from "react-native-reanimated"
import ModalScreen from "../components/ModalScreen"
import usePulseAnimation from "../hooks/usePulseAnimation"
import Container from "../components/Container"

const TransactionModalLoader = () => {
  const animatedStyles = usePulseAnimation(true)

  return (
    <ModalScreen className="!pt-10">
      <Animated.ScrollView
        alwaysBounceVertical={false}
        contentContainerClassName="justify-between flex-grow"
        style={animatedStyles}
      >
        <Container className="items-center pb-4">
          <View className="w-[72] h-[72] rounded-2xl border border-slate-200 bg-gray-200" />
          <View className="justify-center mt-3 h-7">
            <View className="h-6 bg-gray-200 rounded-md w-44" />
          </View>
          <View className="justify-center h-7">
            <View className="h-6 bg-gray-200 rounded-md w-36" />
          </View>
          <View className="justify-center h-5 mt-1">
            <View className="w-24 bg-gray-200 rounded-md h-3.5" />
          </View>
        </Container>
      </Animated.ScrollView>

      <Container className="p-4 bg-white border-t border-slate-200">
        <Animated.View style={animatedStyles} className="gap-3">
          <View className="w-full h-12 bg-gray-200 rounded-lg" />
          <View className="w-full h-12 bg-gray-200 rounded-lg" />
        </Animated.View>
      </Container>
    </ModalScreen>
  )
}

export default TransactionModalLoader
