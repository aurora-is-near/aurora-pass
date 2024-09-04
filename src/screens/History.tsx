import { Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import Container from "../components/Container"
import Transactions from "../components/wallet/Transactions"

const History = () => (
  <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-slate-50">
    <Container className="relative pt-2 pb-5 bg-slate-50">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
          History
        </Text>
      </View>
    </Container>

    <View
      className="flex-grow bg-white shadow-card rounded-t-xl"
      style={{
        shadowOpacity: 0.1,
        elevation: 20,
      }}
    >
      <View className="flex-grow overflow-hidden bg-white rounded-t-xl">
        <Transactions />
      </View>
    </View>
  </SafeAreaView>
)

export default History
