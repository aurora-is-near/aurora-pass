import { Linking, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import LottieView from "lottie-react-native"
import CheckIcon from "../icons/CheckIcon"
import ShareIcon from "../icons/ShareIcon"
import useTheme from "../hooks/useTheme"
import { useShare } from "../hooks/useShare"
import Button from "./Button"
import Container from "./Container"
import ExternalLinkIcon from "../icons/ExternalLinkIcon"

const Success = ({
  heading,
  subHeading,
  explorerLink,
  onContinue,
}: {
  heading: string
  subHeading?: string
  explorerLink?: string
  onContinue: () => void
}) => {
  const theme = useTheme()
  const { share } = useShare()

  const shareAddress = async () => {
    if (!explorerLink) {
      return
    }

    share({ url: explorerLink })
  }

  return (
    <SafeAreaView className="flex-grow pb-4 bg-slate-800">
      <Container className="justify-between flex-grow">
        <View className="relative items-center justify-between flex-1">
          <LottieView
            autoPlay
            loop={false}
            duration={2000}
            source={require("../../assets/confetti.json")}
            style={StyleSheet.absoluteFillObject}
          />
          <View />
          <View className="items-center">
            <View className="items-center justify-center w-20 h-20 pt-1 bg-green-800 rounded-full">
              <CheckIcon
                color={theme.colors.green[400]}
                height={32}
                width={32}
              />
            </View>
            <Text className="mt-4 text-xl leading-6 tracking-tighter text-center text-white font-sans-bold">
              {heading}
            </Text>
            {subHeading && (
              <Text className="mt-2 font-sans text-sm leading-5 text-center text-white/80">
                {subHeading}
              </Text>
            )}
          </View>
          <View />
        </View>

        <View className="w-full gap-y-3">
          {explorerLink && (
            <>
              <Button
                type="outline-white"
                onPress={() => Linking.openURL(explorerLink)}
              >
                View on explorer
                <ExternalLinkIcon
                  color={theme.colors.white}
                  height={24}
                  width={24}
                />
              </Button>
              <Button type="outline-white" onPress={shareAddress}>
                Share explorer link
                <ShareIcon
                  style={{ width: 20, height: 20 }}
                  color={theme.colors.white}
                />
              </Button>
            </>
          )}
          <Button onPress={onContinue}>Done</Button>
        </View>
      </Container>
    </SafeAreaView>
  )
}

export default Success
