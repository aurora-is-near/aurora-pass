import { Pressable, Text, View } from "react-native"
import React from "react"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import ModalScreen from "../../components/ModalScreen"
import Container from "../../components/Container"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"
import { COLORS } from "../../constants/theme"
import { SendStackParamList } from "../../components/Screens"
import { navigate } from "../../utils/RootNavigation"
import KeyboardAvoidingBottomView from "../KeyboardAvoidingBottomView"
import ButtonNew from "../../components/ButtonNew"

type Props = NativeStackScreenProps<SendStackParamList, "Amount">

const Amount = ({ route }: Props) => {
  const { toAddress, token } = route?.params || {}

  return (
    <ModalScreen>
      <Container className="mb-5">
        <View className="flex-row justify-between">
          <Pressable
            className="justify-center w-6 h-6"
            onPress={() => {
              navigate("SendModal", {
                screen: "ChooseToken",
                params: { toAddress },
              })
            }}
          >
            <ArrowLeftSmIcon width={20} height={20} color={COLORS.slate[900]} />
          </Pressable>
          <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Select amount
          </Text>
          <View className="w-6" />
        </View>
      </Container>

      <KeyboardAvoidingBottomView>
        <Container className="gap-3 p-4 border-t border-slate-200">
          <ButtonNew>continue</ButtonNew>
        </Container>
      </KeyboardAvoidingBottomView>
    </ModalScreen>
  )
}

export default Amount
