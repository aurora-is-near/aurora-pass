import { ScrollView, StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useSession } from "../providers/Session/SessionProvider"
import TextInput from "../components/TextInput"
import { useCallback, useEffect, useState } from "react"
import Button from "../components/Button"
import * as Yup from 'yup';
import { validateSchema } from "../utils/validation"
import { supabase } from "../supabase"
import Toast from "react-native-toast-message"
import { useNavigation } from "@react-navigation/native"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"

const UPDATE_TEXT = 'Update';

const ChangeEmail = () => {
  const { user, refreshSession } = useSession()
  const analytics = useAnalytics()

  if (!user) return null

  const [email, setEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [errorMessages, setErrorMessages] = useState<{ [x: string]: string; }>({})
  const navigate = useNavigation();

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .email('That does not look like a valid email address')
      .required('Email is required'),
    confirmEmail: Yup.string()
      .email('That does not look like a valid email address')
      .required('Email confirmation is required')
      .oneOf([Yup.ref('email')], 'Email addresses must match'),
  });

  const onUpdatePress = useCallback(async () => {
    analytics.logEvent('button_click', { click_text: UPDATE_TEXT })

    const errors = await validateSchema(validationSchema, { email, confirmEmail });

    if (Object.keys(errors).length) {
      setErrorMessages(errors);

      return;
    }

    const { data: { user }, error } = await supabase.auth.updateUser({ email });

    if (error) {
      Toast.show({
        type: 'error',
        text1: 'Sorry, something went wrong',
        text2: toError(error).message,
      });

      return
    }

    navigate.goBack();
    refreshSession();
    Toast.show({
      type: 'success',
      text1: 'Email updated',
      text2: user?.email !== user?.new_email
        ? 'A confirmation link has been sent'
        : undefined,
    });
  }, [email, confirmEmail, analytics]);

  // Reset error messages when input values change
  useEffect(() => {
    setErrorMessages({})
  }, [email, confirmEmail]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
    >
        <Text style={styles.descriptionText}>
          Enter your new email address below.
        </Text>
        <TextInput
          label="Email address"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoCapitalize="none"
          value={email}
          setValue={setEmail}
          errorMessage={errorMessages.email}
        />
        <TextInput
          label="Confirm Email address"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoCapitalize="none"
          value={confirmEmail}
          setValue={setConfirmEmail}
          errorMessage={errorMessages.confirmEmail}
        />
      <Button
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
    backgroundColor: COLORS.gray[400],
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES["4xl"],
    paddingBottom: 60,
  },
  descriptionText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.md,
  },
  errorTextContainer: {
    paddingVertical: SIZES.sm,
  },
  button: {
    marginTop: 'auto',
  },
})

export default ChangeEmail
