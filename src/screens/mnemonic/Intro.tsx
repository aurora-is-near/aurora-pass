import { Text, View } from "react-native"
import { navigate } from "../../utils/RootNavigation"
import ModalScreen from "../../components/ModalScreen"
import Container from "../../components/Container"
import ButtonNew from "../../components/ButtonNew"

const Intro = () => (
  <ModalScreen>
    <Container className="items-center justify-between flex-grow">
      <View>
        <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
          Your recovery phrase
        </Text>
        <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-500">
          The recovery phrase is a readable version of your private key which
          enables wallet recovery and gives full access to your digital assets.
          Keep it private, write it down, and store securely.
        </Text>
      </View>
      <View className="rounded-full w-44 h-44 bg-slate-100" />
      <View className="h-20" />
    </Container>
    <Container className="gap-3 p-4 border-t border-slate-200">
      <ButtonNew onPress={() => navigate("MnemonicPhrase")}>Continue</ButtonNew>
    </Container>
  </ModalScreen>
)

export default Intro
