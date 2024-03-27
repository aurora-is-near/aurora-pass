import { useCallback, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import { ScrollView } from "react-native-gesture-handler"
import { SafeAreaView } from "react-native-safe-area-context"
import TextInput from "../../components/TextInput"
import { useSupportEmail } from "../../hooks/useSupportEmail"
import Button from "../../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { BaseContainer } from "../../components/BaseContainer"
import { logger } from "../../logger"
import { useAuroraPassApi } from "../../hooks/useAuroraPassApi"
import { useAlertModal } from "../../providers/AlertModalProvider"

export const Support = () => {
  const [body, setBody] = useState("")
  const [subject, setSubject] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { openSupportEmail } = useSupportEmail({
    onError: () => {
      setIsSubmitting(false)
    },
  })

  const { submitSupportRequest } = useAuroraPassApi()
  const { showAlertModal } = useAlertModal()

  const onSubmit = useCallback(async () => {
    setIsSubmitting(true)

    try {
      await submitSupportRequest({ subject, body })
    } catch (err) {
      // Log an error and open the email client as a fallback
      logger.error(err)
      openSupportEmail(subject, body)
      setIsSubmitting(true)

      return
    }

    setIsSubmitting(true)
    void showAlertModal({
      title: "Success",
      message:
        "Your support request has been sent. We'll get back to you as soon as we can.",
      buttons: [{ text: "OK" }],
      type: "success",
    })
  }, [body, openSupportEmail, showAlertModal, subject, submitSupportRequest])

  return (
    <View>
      <ScrollView style={styles.container}>
        <BaseContainer>
          <Text style={styles.paragraph}>Got a problem or a question?</Text>
          <Text style={styles.paragraph}>
            Use the form below to get in touch.
          </Text>
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput value={subject} setValue={setSubject} />
            <Text style={styles.inputLabel}>Your enquiry</Text>
            <TextInput
              multiline
              value={body}
              setValue={setBody}
              onSubmitEditing={onSubmit}
              returnKeyType="send"
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
          <SafeAreaView edges={["bottom"]} style={styles.footerSafeArea}>
            <Button disabled={isSubmitting} onPress={onSubmit}>
              Send
            </Button>
          </SafeAreaView>
        </BaseContainer>
      </ScrollView>
    </View>
  )
}

export default Support

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    flexGrow: 1,
    paddingBottom: 60,
    paddingTop: SIZES["2xl"],
  },
  footerSafeArea: {
    backgroundColor: COLORS.gray[100],
    paddingBottom: SIZES["4xl"],
  },
  form: {
    flex: 1,
    marginTop: SIZES.xl,
  },
  inputLabel: {
    ...FONTS.md,
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
  },
  paragraph: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.sm,
    textAlign: "center",
  },
})
