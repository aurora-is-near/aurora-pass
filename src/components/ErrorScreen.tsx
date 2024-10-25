import { Linking, Text, View } from "react-native"
import useTheme from "../hooks/useTheme"
import ExclamationCircleIcon from "../icons/ExclamationCircleIcon"
import Button from "./Button"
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
}) => {
  const theme = useTheme()

  return (
    <View className="flex-col items-center justify-center flex-grow">
      <View className="rounded-full bg-rose-500 h-9 w-9">
        <ExclamationCircleIcon
          height={36}
          width={36}
          color={theme.colors.rose[200]}
        />
      </View>
      <Text className="mt-3 text-base text-center font-sans-medium text-slate-900">
        {heading}
      </Text>
      {subHeading && (
        <Text className="mt-1 font-sans text-sm text-center text-slate-500">
          {subHeading}
        </Text>
      )}
      <View className="items-center gap-3 mt-3">
        {explorerLink && (
          <Button
            type="outline"
            size="xs"
            onPress={() => Linking.openURL(explorerLink)}
          >
            View on explorer
            <ArrowUpRightIconSm
              color={theme.colors.slate[900]}
              height={16}
              width={16}
            />
          </Button>
        )}
        <Button type="outline" size="xs" onPress={onContinue}>
          {onContinueText}
        </Button>
      </View>
    </View>
  )
}

export default ErrorScreen
