import { Keyboard, Pressable, ScrollView, Text } from "react-native"
import { Controller, useForm } from "react-hook-form"
import Toast from "react-native-toast-message"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useCallback } from "react"
import * as Clipboard from "expo-clipboard"
import useWallet from "../hooks/useWallet"
import { navigationRef } from "../utils/RootNavigation"
import Button from "../components/Button"
import Container from "../components/Container"
import KeyboardPaddingView from "../components/KeyboardPaddingView"
import TextInput from "../components/TextInput"
import SquareTwoStackSmIcon from "../icons/SquareTwoStackSmIcon"
import useMixpanel from "../hooks/useMixpanel"
import useTheme from "../hooks/useTheme"

type FormData = {
  mnemonic: string
}

const ImportWallet = () => {
  const { colors } = useTheme()
  const { bottom } = useSafeAreaInsets()
  const { importWallet } = useWallet()
  const {
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()
  const { trackEvent } = useMixpanel()

  const submit = handleSubmit(async ({ mnemonic }) => {
    const cleanedMnemonic = mnemonic.replace(/(\r\n|\r|\n|\s+)/g, " ").trim()

    await new Promise((r) => {
      setTimeout(r, 100)
    })

    try {
      await importWallet(cleanedMnemonic)
      trackEvent("Import wallet")

      // Reset the navigation state as, once a wallet has been successfully
      // imported, we don't want to be able to use the hardware back buttons or
      // gestures to go back to the import wallet screen.
      navigationRef.reset({
        index: 0,
        routes: [
          {
            name: "WalletCreation",
            params: {
              screen: "WalletImported",
            },
          },
        ],
      })
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Import failed",
        text2: "Please make sure you entered your recovery phrase correctly.",
      })
    }
  })

  const onPastePress = useCallback(async () => {
    let value

    try {
      value = await Clipboard.getStringAsync()
    } catch (error: unknown) {
      setError("mnemonic", {
        message: "Unable to paste, please try again",
      })

      return
    }

    setValue("mnemonic", value)
  }, [setValue, setError])

  return (
    <Pressable
      onPress={Keyboard.dismiss}
      accessible={false}
      className="flex-grow bg-slate-50"
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-4 flex-grow"
        alwaysBounceVertical={false}
      >
        <Container>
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
              <TextInput
                label="Wallet recovery phrase"
                autoCapitalize="none"
                multiline
                textAlignVertical="top"
                keyboardType="default"
                error={errors?.mnemonic?.message}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="h-32 mt-4"
              />
            )}
          />
          <Button
            className="mt-4"
            type="outline"
            size="sm"
            disabled={isSubmitting}
            onPress={onPastePress}
          >
            <SquareTwoStackSmIcon
              height={20}
              width={20}
              color={colors.slate[900]}
            />
            Paste
          </Button>
        </Container>
      </ScrollView>

      <Container
        className="py-4 border-t border-slate-200 bg-slate-50"
        style={{
          marginBottom: bottom,
        }}
      >
        <Button onPress={submit} loading={isSubmitting}>
          Import
        </Button>
        <KeyboardPaddingView />
      </Container>
    </Pressable>
  )
}

export default ImportWallet
