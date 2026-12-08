import {
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import * as Yup from "yup"
import { isAuthError } from "@supabase/supabase-js"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import { RouteProp, useRoute } from "@react-navigation/native"
import { navigate } from "../utils/RootNavigation"
import { supabase } from "../supabase"
import { AUTH_CALLBACK_URL } from "../utils/constants"
import { logger } from "../logger"
import { useAlertModal } from "../hooks/useAlertModal"
import Container from "../components/Container"
import TextInput from "../components/TextInput"
import Button from "../components/Button"
import AppleLoginButton from "../components/AppleLoginButton"
import GoogleLoginButton from "../components/GoogleLoginButton"
import { OnboardingStackParamList } from "../types/navigation"
import KeyboardPaddingView from "../components/KeyboardPaddingView"

type FormData = {
  email: string
}

const schema = Yup.object().shape({
  email: Yup.string()
    .email("That does not look like a valid email address")
    .required("Email is required"),
})

const Login = () => {
  const { showAlertModal } = useAlertModal()
  const route = useRoute<RouteProp<OnboardingStackParamList, "Login">>()
  const { authErrorMessage } = route.params ?? {}

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  })

  const sendMagicLink = handleSubmit(async ({ email }) => {
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: AUTH_CALLBACK_URL,
      },
    })

    if (error) {
      // Log unexpected errors. If the user tries to request multiple emails
      // in a 60 second period, for example, then an error is totally expected
      // and not useful to show in our error logs.
      if (!isAuthError(error)) {
        logger.error(error)
      }

      showAlertModal({
        title: "Something went wrong",
        message: isAuthError(error)
          ? error.message
          : "Please try again. If problem persists, please contact support.",
      })

      return
    }

    if (!data.user) {
      navigate("Onboarding", { screen: "EmailSent", params: { email } })
    }
  })

  return (
    <SafeAreaView className="flex-grow bg-white">
      <Pressable
        className="flex-grow"
        onPress={Keyboard.dismiss}
        accessible={false}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="py-4 flex-grow"
          alwaysBounceVertical={false}
        >
          <Container className="items-center justify-center flex-grow">
            <Image
              source={require("../images/AuroraTriangleLarge.png")}
              className="w-10 h-10"
              style={{
                resizeMode: "contain",
              }}
            />
            <Text className="mt-3 text-xl leading-6 tracking-tight font-sans-bold text-slate-900">
              Get your pass to Aurora
            </Text>
            <Text className="mt-2 text-sm leading-none text-slate-500 font-sans-medium">
              Explore the decentralized web today
            </Text>

            {/* This block is used for generic error messages, such as those
              raised when an email link is valid or has expired. */}
            {authErrorMessage && (
              <Text className="mt-5 text-sm leading-none text-rose-600 font-sans-bold">
                {authErrorMessage}
              </Text>
            )}
            <Controller
              control={control}
              name="email"
              rules={{
                required: true,
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Email address"
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  autoCapitalize="none"
                  error={errors?.email?.message}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  className="mt-5"
                />
              )}
            />
            <Button
              className="w-full mt-4"
              loading={isSubmitting}
              onPress={sendMagicLink}
            >
              Send magic link
            </Button>

            <View className="relative items-center justify-center w-full my-5">
              <View className="absolute w-full h-px bg-slate-300" />
              <View className="flex items-center justify-center w-16 bg-white">
                <Text className="text-sm leading-none tracking-widest uppercase text-slate-500 font-sans-bold">
                  or
                </Text>
              </View>
            </View>

            <View className="w-full gap-y-3">
              <AppleLoginButton />
              <GoogleLoginButton />
            </View>
          </Container>
        </ScrollView>

        <KeyboardPaddingView />
      </Pressable>
    </SafeAreaView>
  )
}

export default Login
