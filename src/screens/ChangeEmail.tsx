import { Keyboard, Pressable, Text } from "react-native"
import { useEffect } from "react"
import * as Yup from "yup"
import Toast from "react-native-toast-message"
import { useNavigation } from "@react-navigation/native"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Animated, {
  Easing,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { useSession } from "../providers/SessionProvider"
import { supabase } from "../supabase"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"
import ModalScreen from "../components/ModalScreen"
import Container from "../components/Container"
import TextInputNew from "../components/TextInputNew"
import ButtonNew from "../components/ButtonNew"

const UPDATE_TEXT = "Update"

type FormData = {
  email: string
  confirmEmail: string
}

const schema = Yup.object().shape({
  email: Yup.string()
    .email("That does not look like a valid email address")
    .required("Email is required"),
  confirmEmail: Yup.string()
    .email("That does not look like a valid email address")
    .required("Email confirmation is required")
    .oneOf([Yup.ref("email")], "Email addresses must match"),
})

const ChangeEmail = () => {
  const analytics = useAnalytics()
  const navigate = useNavigation()
  const { user, refreshSession } = useSession()

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  })

  const handleUpdatePress = handleSubmit(async ({ email }) => {
    analytics.logEvent("button_click", { click_text: UPDATE_TEXT })

    const {
      data: { user },
      error,
    } = await supabase.auth.updateUser({ email })

    if (error) {
      return Toast.show({
        type: "error",
        text1: "Sorry, something went wrong",
        text2: toError(error).message,
      })
    }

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
  })

  const animatedBottom = useSharedValue(0)
  const { bottom } = useSafeAreaInsets()

  useEffect(() => {
    const hideListener = Keyboard.addListener("keyboardWillHide", (e) => {
      animatedBottom.value = withTiming(0, {
        duration: e.duration,
        easing: Easing.bezier(0.17, 0.59, 0.4, 0.77),
      })
    })
    const showListener = Keyboard.addListener("keyboardWillShow", (e) => {
      animatedBottom.value = withTiming(e.endCoordinates.height - bottom, {
        duration: e.duration,
        easing: Easing.bezier(0.17, 0.59, 0.4, 0.77),
      })
    })

    return () => {
      hideListener.remove()
      showListener.remove()
    }
  }, [bottom, animatedBottom])

  if (!user) {
    return null
  }

  return (
    <ModalScreen className="pt-8">
      <Pressable
        onPress={Keyboard.dismiss}
        accessible={false}
        className="justify-between flex-grow"
      >
        <Container className="flex-1">
          <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Change email
          </Text>
          <Text className="mt-2 text-sm leading-5 text-center text-slate-500">
            We’ll send a confirmation link to both{"\n"} your old and new email
            addresses.
          </Text>

          <Controller
            control={control}
            name="email"
            rules={{
              required: true,
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInputNew
                label="New email address"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                autoCapitalize="none"
                error={errors?.email?.message}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="mt-4"
              />
            )}
          />
          <Controller
            control={control}
            name="confirmEmail"
            rules={{
              required: true,
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInputNew
                label="Confirm new email address"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                autoCapitalize="none"
                error={errors?.confirmEmail?.message}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="mt-4"
              />
            )}
          />
        </Container>

        <Animated.View
          className="absolute inset-x-0 bottom-0"
          style={{
            bottom: animatedBottom,
          }}
        >
          <Container className="gap-3 p-4 border-t border-slate-200">
            <ButtonNew loading={isSubmitting} onPress={handleUpdatePress}>
              {UPDATE_TEXT}
            </ButtonNew>
          </Container>
        </Animated.View>
      </Pressable>
    </ModalScreen>
  )
}

export default ChangeEmail
