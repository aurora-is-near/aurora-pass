import { ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import Container from "../components/Container"
import Transactions from "../components/wallet/Transactions"

const History = () => {
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-slate-50"
    >
      <ScrollView alwaysBounceVertical={false}>
        <Container className="relative pt-2 pb-5 bg-slate-50">
          <View className="flex-row items-center justify-between mb-5">
            <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
              History
            </Text>
          </View>

          <Transactions />
        </Container>
      </ScrollView>
    </SafeAreaView>
  )
}

export default History
