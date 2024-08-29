import { Text, View } from "react-native"
import { navigate } from "../utils/RootNavigation"
import { useIap } from "../providers/IapProvider"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../utils/constants"
import Container from "../components/Container"
import Button from "../components/Button"
import ModalScreen from "../components/ModalScreen"

const TransactionsExplainer = () => {
  const { iapProducts } = useIap()

  return (
    <ModalScreen className="flex-grow" dark>
      <Container className="items-center justify-between flex-1 pt-6 pb-2">
        <View />
        <View className="items-center flex-1 mt-12">
          <View className="w-64 h-64 rounded-full bg-black/20" />

          <Text className="mt-12 text-2xl leading-7 tracking-tighter text-center text-white font-sans-bold">
            Transactions
          </Text>
          <Text className="mt-3 text-base leading-6 text-center font-sans-medium text-white/80">
            Each blockchain operation cost one transaction credit. Aurora Pass
            provides {NUMBER_OF_FREE_TRANSACTIONS} free transactions per month,
            with the option to purchase additional transaction packs that do not
            expire.
          </Text>
        </View>
        <View className="w-full mt-10 gap-y-2.5">
          {!!iapProducts.length && (
            <Button onPress={() => navigate("IapProducts")}>
              Buy extra transactions
            </Button>
          )}
          <Button type="secondary" onPress={() => navigate("HomeTabs")}>
            Close
          </Button>
        </View>
      </Container>
    </ModalScreen>
  )
}

export default TransactionsExplainer
