import { Keyboard, Pressable, Text } from "react-native"
import { Controller, useForm } from "react-hook-form"
import Toast from "react-native-toast-message"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import useWallet from "../hooks/useWallet"
import { navigate } from "../utils/RootNavigation"
import ButtonNew from "../components/ButtonNew"
import Container from "../components/Container"
import KeyboardAvoidingBottomView from "./KeyboardAvoidingBottomView"
import TextInputNew from "../components/TextInputNew"

type FormData = {
  mnemonic: string
}

const ImportWallet = () => {
  const { bottom } = useSafeAreaInsets()
  const { importWallet } = useWallet()
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const submit = handleSubmit(async ({ mnemonic }) => {
    const cleanedMnemonic = mnemonic.replace(/(\r\n|\r|\n|\s+)/g, " ").trim()

    await new Promise((r) => {
      setTimeout(r, 100)
    })

    try {
      await importWallet(cleanedMnemonic)
      navigate("HomeTabs", { screen: "Wallet" })
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Import failed",
        text2: "Please make sure you entered your recovery phrase correctly.",
      })
    }
  })

  return (
    <Pressable
      onPress={Keyboard.dismiss}
      accessible={false}
      className="flex-grow bg-slate-50"
    >
      <Container className="mt-4">
        <Text className="font-sans text-sm leading-5 text-slate-500">
          Enter your wallet recovery phrase. It’s a list of 12 to 24 words
          entered in a specific order.
        </Text>
        <Controller
          control={control}
          name="mnemonic"
          rules={{
            required: true,
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInputNew
              label="Wallet recovery phrase"
              autoCapitalize="none"
              multiline
              textAlignVertical="top"
              keyboardType="default"
              error={errors?.mnemonic?.message}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              className="h-40 mt-4"
            />
          )}
        />
      </Container>

      <KeyboardAvoidingBottomView>
        <Container
          className="gap-3 p-4 border-t border-slate-200"
          style={{
            marginBottom: bottom,
          }}
        >
          <ButtonNew onPress={submit} loading={isSubmitting}>
            Import
          </ButtonNew>
        </Container>
      </KeyboardAvoidingBottomView>
    </Pressable>
  )
}

export default ImportWallet
