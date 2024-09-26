import { NativeStackScreenProps } from "@react-navigation/native-stack"
import {
  Image,
  ImageSourcePropType,
  Linking,
  Pressable,
  Text,
  View,
} from "react-native"
import { useEffect, useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { cssInterop } from "nativewind"
import clsx from "clsx"
import { navigate } from "../utils/RootNavigation"
import { COLORS } from "../constants/theme"
import { OnboardingStackParamList } from "../navigation/OnboardingStack"
import { useSession } from "../providers/SessionProvider"
import Envelope from "../icons/Envelope"
import Button from "../components/Button"

type Props = NativeStackScreenProps<OnboardingStackParamList, "EmailSent">

type EmailProvider = {
  name: string
  scheme: string
  iconSrc: ImageSourcePropType
}

cssInterop(SafeAreaView, {
  className: {
    target: "style",
  },
})

const emailProviders: EmailProvider[] = [
  {
    name: "Outlook",
    scheme: "ms-outlook://",
    iconSrc: require("../images/Outlook.png"),
  },
  {
    name: "Gmail",
    scheme: "googlegmail://",
    iconSrc: require("../images/Gmail.png"),
  },
  {
    name: "Mail",
    scheme: "message://",
    iconSrc: require("../images/AppleMail.png"),
  },
]

const EmailSent = ({ route }: Props) => {
  const { email } = route.params
  const [availableEmailProviders, setAvailableEmailProviders] = useState<
    EmailProvider[]
  >([])

  const { authErrorMessage } = useSession()

  const loadEmailProviders = async () => {
    const providers: EmailProvider[] = []

    await Promise.all(
      emailProviders.map(async (provider) => {
        if (await Linking.canOpenURL(provider.scheme)) {
          providers.push(provider)
        }
      })
    )

    setAvailableEmailProviders(providers)
  }

  useEffect(() => {
    void loadEmailProviders()
  }, [])

  useEffect(() => {
    if (authErrorMessage) {
      navigate("Onboarding", { screen: "Login" })
    }
  }, [authErrorMessage])

  return (
    <SafeAreaView className="flex-1">
      <View className="items-center justify-center flex-1">
        <View className="relative">
          <Envelope height={40} width={40} color={COLORS.green[500]} />
          <View className="absolute top-0 w-2 h-2 rounded-full bg-rose-500 -right-2" />
        </View>
        <Text className="mt-3 text-xl leading-6 tracking-tight text-center font-sans-bold text-slate-900">
          Check your email
        </Text>
        <Text className="mt-2 text-sm leading-none text-center font-sans-medium text-slate-500">
          We sent a link to {email.toLowerCase()}.
        </Text>
        <Text className="mt-2 text-sm leading-none text-center font-sans-medium text-slate-500">
          Click the link in the email to login.
        </Text>
        <Text className="mt-6 font-sans text-xs leading-4 text-center text-slate-500">
          Didn’t receive an email?
        </Text>
        <Pressable
          className="p-1.5"
          onPress={() => navigate("Onboarding", { screen: "Login" })}
        >
          <Text className="text-sm leading-none text-green-600 font-sans-medium">
            Try again
          </Text>
        </Pressable>
      </View>

      {!!availableEmailProviders.length && (
        <View className="border-t border-slate-300 p-4 gap-2.5 flex-row flex-wrap">
          {availableEmailProviders.map((emailProvider, index) => (
            <Button
              key={emailProvider.name}
              onPress={() => Linking.openURL(emailProvider.scheme)}
              type="secondary"
              className={clsx({
                "flex-1": index !== 2,
                "w-full": index === 2,
              })}
            >
              <Image
                source={emailProvider.iconSrc}
                style={{
                  height: 30,
                  width: 30,
                  resizeMode: "contain",
                }}
              />
              <Text className="text-slate-900 font-sans-medium text-md">
                Open {emailProvider.name}
              </Text>
            </Button>
          ))}
        </View>
      )}
    </SafeAreaView>
  )
}

export default EmailSent
