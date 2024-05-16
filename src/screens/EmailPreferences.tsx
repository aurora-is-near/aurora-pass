import { useCallback, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import Toast from "react-native-toast-message"
import { useNavigation } from "@react-navigation/native"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { BaseContainer } from "../components/BaseContainer"
import FooterSafeAreaView from "./FooterSafeAreaView"
import Checkbox from "../components/Checkbox"
import { useUserProfile } from "../hooks/useUserProfile"

export const EmailPreferences = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigation = useNavigation()
  const { updateUserProfile, userProfile } = useUserProfile()
  const [marketingEmailsEnabled, setMarketingEmailsEnabled] = useState(
    userProfile?.marketing_opt_out ?? false
  )

  const onSubmit = useCallback(async () => {
    setIsSubmitting(true)
    updateUserProfile(
      { marketing_opt_out: marketingEmailsEnabled },
      {
        onSuccess: () => {
          navigation.goBack()
          Toast.show({
            type: "success",
            text1: "Email preferences updated",
          })
        },
        onSettled: () => {
          setIsSubmitting(false)
        },
      }
    )
  }, [marketingEmailsEnabled, updateUserProfile, navigation])

  return (
    <View style={styles.container}>
      <BaseContainer style={styles.flexContainer} size="large">
        <View style={styles.flexContainer}>
          <Text style={styles.paragraph}>
            From time to time, we would like to send you emails about new
            features, promotions and updates about the Aurora ecosystem.
          </Text>
          <Text style={styles.paragraph}>
            If you do not want to hear from us you can disable marketing emails
            by checking the box below.
          </Text>
          <Checkbox
            text="Opt-out of marketing emails"
            checked={marketingEmailsEnabled}
            setChecked={setMarketingEmailsEnabled}
          />
        </View>
        <FooterSafeAreaView>
          <Button
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={onSubmit}
          >
            Save
          </Button>
        </FooterSafeAreaView>
      </BaseContainer>
    </View>
  )
}

export default EmailPreferences

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    flexGrow: 1,
    paddingTop: SIZES["2xl"],
  },
  flexContainer: {
    flexGrow: 1,
  },
  paragraph: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xl,
  },
})
