import { useCallback, useState } from "react"
import { Text, View } from "react-native"
import Toast from "react-native-toast-message"
import { useNavigation } from "@react-navigation/native"
import Checkbox from "../components/Checkbox"
import { useUserProfile } from "../hooks/useUserProfile"
import Container from "../components/Container"
import ModalScreen from "../components/ModalScreen"
import ButtonNew from "../components/ButtonNew"

export const EmailPreferences = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigation = useNavigation()
  const { updateUserProfile, userProfile } = useUserProfile()
  const [marketingEmailsEnabled, setMarketingEmailsEnabled] = useState(
    userProfile?.marketing_opt_out ?? false
  )
  const hasChanged = marketingEmailsEnabled !== userProfile?.marketing_opt_out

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
    <ModalScreen className="pt-8">
      <View className="justify-between flex-grow">
        <Container className="flex-1">
          <Text className="text-xl leading-6 tracking-tighter font-sans-bold text-slate-900">
            Email preferences
          </Text>
          <Text className="mt-2 font-sans text-sm leading-5 text-slate-500">
            From time to time, we would like to send you emails about new
            features, promotions and updates about the Aurora ecosystem.
          </Text>
          <Text className="mt-2 font-sans text-sm leading-5 text-slate-500">
            If you do not want to hear from us you can disable marketing emails
            by checking the box below.
          </Text>
          <View className="mt-4">
            <Checkbox
              text="Opt-out of marketing emails"
              checked={marketingEmailsEnabled}
              setChecked={setMarketingEmailsEnabled}
            />
          </View>
        </Container>
        <Container className="gap-3 p-4 border-t border-slate-200">
          <ButtonNew
            loading={isSubmitting}
            onPress={onSubmit}
            disabled={!hasChanged}
          >
            Save
          </ButtonNew>
        </Container>
      </View>
    </ModalScreen>
  )
}

export default EmailPreferences
