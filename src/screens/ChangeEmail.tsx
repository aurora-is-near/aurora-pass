import { ScrollView, StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useSession } from "../providers/Session/SessionProvider"
import TextInput from "../components/TextInput"
import { useCallback, useEffect, useState } from "react"
import Button from "../components/Button"
import * as Yup from "yup"
import { validateSchema } from "../utils/validation"
import { supabase } from "../supabase"
import Toast from "react-native-toast-message"
import { useNavigation } from "@react-navigation/native"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"

const UPDATE_TEXT = "Update"

const ChangeEmail = () => {
  const analytics = useAnalytics()
  const navigate = useNavigation()
  const { user, refreshSession } = useSession()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [confirmEmail, setConfirmEmail] = useState("")
  const [errorMessages, setErrorMessages] = useState<{ [x: string]: string }>(
    {}
  )

  if (!user) return null

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .email("That does not look like a valid email address")
      .required("Email is required"),
    confirmEmail: Yup.string()
      .email("That does not look like a valid email address")
      .required("Email confirmation is required")
      .oneOf([Yup.ref("email")], "Email addresses must match"),
  })

  const onUpdatePress = useCallback(async () => {
    try {
      setLoading(true)

      analytics.logEvent("button_click", { click_text: UPDATE_TEXT })

      const errors = await validateSchema(validationSchema, {
        email,
        confirmEmail,
      })

      if (Object.keys(errors).length) {
        setErrorMessages(errors)
        throw errors
      }

      const {
        data: { user },
        error,
      } = await supabase.auth.updateUser({ email })

      if (error) {
        Toast.show({
          type: "error",
          text1: "Sorry, something went wrong",
          text2: toError(error).message,
        })

        throw error
      }

      setLoading(false)
      navigate.goBack()
      await refreshSession()
      Toast.show({
        type: "success",
        text1: "Confirmation emails sent",
        text2:
          user?.email !== user?.new_email
            ? "Please confirm the change by clicking the links in the emails."
            : undefined,
      })
    } catch (error) {
      setLoading(false)
    }
  }, [email, confirmEmail, analytics])

  // Reset error messages when input values change
  useEffect(() => setErrorMessages({}), [email, confirmEmail])

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.heading}>Enter your new email address below</Text>
      <Text style={styles.paragraph}>
        We will send a confirmation link to both your old and new email address.
      </Text>
      <TextInput
        label="New email address"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoCapitalize="none"
        value={email}
        setValue={setEmail}
        errorMessage={errorMessages.email}
      />
      <TextInput
        label="Confirm new email address"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoCapitalize="none"
        value={confirmEmail}
        setValue={setConfirmEmail}
        errorMessage={errorMessages.confirmEmail}
      />
      <Button
        disabled={loading}
        loading={loading}
        onPress={onUpdatePress}
        style={styles.button}
      >
        {UPDATE_TEXT}
      </Button>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES["2xl"],
    paddingBottom: 60,
  },
  heading: {
    ...FONTS["xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    color: COLORS.gray[900],
    textAlign: "center",
    marginVertical: SIZES.lg,
  },
  button: {
    marginTop: "auto",
  },
})

export default ChangeEmail
