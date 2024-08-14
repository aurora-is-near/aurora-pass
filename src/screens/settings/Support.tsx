import { Keyboard, Pressable, Text } from "react-native"
import { ScrollView } from "react-native-gesture-handler"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as Yup from "yup"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useSupportEmail } from "../../hooks/useSupportEmail"
import { logger } from "../../logger"
import { useAuroraPassApi } from "../../hooks/useAuroraPassApi"
import { useAlertModal } from "../../providers/AlertModalProvider"
import Container from "../../components/Container"
import ButtonNew from "../../components/ButtonNew"
import TextInputNew from "../../components/TextInputNew"
import KeyboardAvoidingBottomView from "../KeyboardAvoidingBottomView"
import { navigationRef } from "../../utils/RootNavigation"

type FormData = {
  subject: string
  body: string
}

const schema = Yup.object().shape({
  subject: Yup.string().required("Subject is required"),
  body: Yup.string().required("Message is required"),
})

export const Support = () => {
  const { bottom } = useSafeAreaInsets()
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  })

  const { openSupportEmail } = useSupportEmail()
  const { submitSupportRequest } = useAuroraPassApi()
  const { showAlertModal } = useAlertModal()

  const closeSupportScreen = () => {
    reset()
    navigationRef?.canGoBack() && navigationRef.goBack()
  }

  const submit = handleSubmit(async ({ subject, body }) => {
    try {
      await submitSupportRequest({ subject, body })
    } catch (err) {
      // Log an error and open the email client as a fallback
      logger.error(err)
      openSupportEmail(subject, body)

      return
    }

    void showAlertModal({
      title: "Enquiry sent!",
      message:
        "Your support request has been sent. We'll get back to you as soon as we can.",
      buttons: [{ text: "OK", onPress: () => closeSupportScreen() }],
      type: "success",
    })
  })

  return (
    <ScrollView
      className="bg-slate-50"
      contentContainerClassName="flex-grow pt-4"
      alwaysBounceVertical={false}
    >
      <Pressable
        onPress={Keyboard.dismiss}
        accessible={false}
        className="justify-between flex-grow"
      >
        <Container>
          <Text className="font-sans text-sm leading-5 text-slate-500">
            Have a problem or a question?{"\n"}Use the form below to get in
            touch.
          </Text>

          <Controller
            control={control}
            name="subject"
            rules={{
              required: true,
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInputNew
                label="Subject"
                keyboardType="default"
                error={errors?.subject?.message}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="mt-4"
              />
            )}
          />

          <Controller
            control={control}
            name="body"
            rules={{
              required: true,
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInputNew
                label="Your enquiry"
                multiline
                textAlignVertical="top"
                keyboardType="default"
                numberOfLines={6}
                error={errors?.body?.message}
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
              Send
            </ButtonNew>
          </Container>
        </KeyboardAvoidingBottomView>
      </Pressable>
    </ScrollView>
  )
}

export default Support
