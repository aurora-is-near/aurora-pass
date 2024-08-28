import { Linking, Text, View } from "react-native"
import { COLORS } from "../constants/theme"
import ExclamationCircleIcon from "../icons/ExclamationCircleIcon"
import ButtonNew from "./ButtonNew"
import ArrowUpRightIconSm from "../icons/ArrowUpRightIconSm"

const ErrorScreen = ({
  heading,
  subHeading,
  onContinue,
  onContinueText,
  explorerLink,
}: {
  heading: string
  subHeading?: string
  onContinue: () => void
  onContinueText: string
  explorerLink?: string
}) => (
  <View className="flex-col items-center justify-center flex-grow gap-y-3">
    <View className="rounded-full bg-rose-500 h-9 w-9">
      <ExclamationCircleIcon height={36} width={36} color="#FECDD3" />
    </View>
    <Text className="text-base leading-none text-center font-sans-medium text-slate-900">
      {heading}
    </Text>
    {subHeading && (
      <Text className="font-sans text-sm leading-none text-center text-slate-500">
        {subHeading}
      </Text>
    )}
    <View className="items-center gap-3">
      {explorerLink && (
        <ButtonNew
          type="outline"
          size="xs"
          onPress={() => Linking.openURL(explorerLink)}
        >
          View on explorer
          <ArrowUpRightIconSm
            color={COLORS.slate[900]}
            height={16}
            width={16}
          />
        </ButtonNew>
      )}
      <ButtonNew type="outline" size="xs" onPress={onContinue}>
        {onContinueText}
      </ButtonNew>
    </View>
  </View>
)

export default ErrorScreen
