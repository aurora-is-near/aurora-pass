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
import { RootStackParamList } from "../components/Screens"
import { useSession } from "../providers/SessionProvider"
import Envelope from "../icons/Envelope"
import ButtonNew from "../components/ButtonNew"

type Props = NativeStackScreenProps<RootStackParamList, "EmailSent">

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
      navigate("Login")
    }
  }, [authErrorMessage])

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 items-center justify-center">
        <View className="relative">
          <Envelope height={40} width={40} color={COLORS.green[500]} />
          <View className="bg-rose-500 h-2 w-2 rounded-full absolute top-0 -right-2" />
        </View>
        <Text className="text-center mt-3 font-sans-bold text-xl leading-6 text-slate-900 tracking-tight">
          Check your email
        </Text>
        <Text className="text-center font-sans-medium text-slate-500 text-sm leading-none mt-2">
          We sent a link to {email.toLowerCase()}.
        </Text>
        <Text className="text-center font-sans-medium text-slate-500 text-sm leading-none mt-2">
          Click the link in the email to login.
        </Text>
        <Text className="mt-6 text-center text-xs leading-4 text-slate-500">
          Didn’t receive an email?
        </Text>
        <Pressable className="p-1.5" onPress={() => navigate("Login")}>
          <Text className="text-green-600 font-sans-medium text-sm leading-none">
            Try again
          </Text>
        </Pressable>
      </View>

      {!!availableEmailProviders.length && (
        <View className="border-t border-slate-300 p-4 gap-2.5 flex-row flex-wrap">
          {availableEmailProviders.map((emailProvider, index) => (
            <ButtonNew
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
            </ButtonNew>
          ))}
        </View>
      )}
    </SafeAreaView>
  )
}

export default EmailSent
