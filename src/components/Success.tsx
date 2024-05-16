import { Linking, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import CheckIcon from "../icons/CheckIcon"
import ShareIcon from "../icons/ShareIcon"
import { COLORS } from "../constants/theme"
import { useShare } from "../hooks/useShare"
import ButtonNew from "./ButtonNew"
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
  const { share } = useShare()

  const shareAddress = async () => {
    if (!explorerLink) {
      return
    }

    share({ url: explorerLink })
  }

  return (
    <SafeAreaView className="bg-[#193910] flex-grow pb-4">
      <Container className="flex-grow justify-between items-center">
        <View />

        <View className="items-center">
          <View className="h-20 w-20 bg-green-800 rounded-full items-center justify-center">
            <CheckIcon color={COLORS.green[400]} height={32} width={32} />
          </View>
          <Text className="text-xl leading-6 tracking-tighter font-sans-bold text-white mt-4 text-center">
            {heading}
          </Text>
          {subHeading && (
            <Text className="mt-2 text-white/80 text-sm leading-5 text-center">
              {subHeading}
            </Text>
          )}
        </View>

        <View className="w-full gap-y-3">
          <ButtonNew onPress={onContinue}>Done</ButtonNew>
          {explorerLink && (
            <>
              <ButtonNew
                type="outline-white"
                onPress={() => Linking.openURL(explorerLink)}
              >
                View on explorer
                <ExternalLinkIcon color={COLORS.white} height={24} width={24} />
              </ButtonNew>
              <ButtonNew type="outline-white" onPress={shareAddress}>
                Share explorer link
                <ShareIcon
                  style={{ width: 20, height: 20 }}
                  color={COLORS.white}
                />
              </ButtonNew>
            </>
          )}
        </View>
      </Container>
    </SafeAreaView>
  )
}

export default Success
