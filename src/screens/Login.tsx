import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  Text,
  View,
} from "react-native"
import * as Yup from "yup"
import { isAuthError } from "@supabase/supabase-js"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import { navigate } from "../utils/RootNavigation"
import { supabase } from "../supabase"
import { AUTH_CALLBACK_URL } from "../utils/constants"
import { logger } from "../logger"
import { useAlertModal } from "../providers/AlertModalProvider"
import { Container } from "../components/Container"
import TextInputNew from "../components/TextInputNew"
import ButtonNew from "../components/ButtonNew"
import AppleLoginButton from "../components/AppleLoginButton"
import GoogleLoginButton from "../components/GoogleLoginButton"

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

      showAlertModal(
        "Something went wrong",
        isAuthError(error)
          ? error.message
          : "Please try again. If problem persists, please contact support."
      )

      return
    }

    if (!data.user) {
      navigate("EmailSent", { email })
    }
  })

  return (
    <SafeAreaView className="bg-white flex-1">
      <Container size="md" className="flex-1">
        <Pressable
          onPress={Keyboard.dismiss}
          accessible={false}
          className="flex-1 justify-center"
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 150 : 0}
            className="justify-center items-center"
          >
            <Image
              source={require("../images/AuroraTriangleLarge.png")}
              className="h-10 w-10"
              style={{
                resizeMode: "contain",
              }}
            />
            <Text className="text-xl font-sans-bold text-slate-900 leading-6 mt-3 tracking-tight">
              Get your pass to Aurora
            </Text>
            <Text className="text-slate-500 text-sm mt-2 leading-none font-sans-medium">
              Explore the decentralized web today
            </Text>
            <Controller
              control={control}
              name="email"
              rules={{
                required: true,
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInputNew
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
            <ButtonNew
              className="mt-4 w-full"
              loading={isSubmitting}
              onPress={sendMagicLink}
            >
              Send magic link
            </ButtonNew>

            <View className="w-full justify-center items-center my-5 relative">
              <View className="absolute bg-slate-300 w-full h-px" />
              <View className="bg-white flex items-center justify-center w-16">
                <Text className="uppercase text-slate-500 font-sans-bold text-sm leading-none tracking-widest">
                  or
                </Text>
              </View>
            </View>

            <View className="gap-y-3 w-full">
              <AppleLoginButton />
              <GoogleLoginButton />
            </View>
          </KeyboardAvoidingView>
        </Pressable>
      </Container>
    </SafeAreaView>
  )
}

export default Login
