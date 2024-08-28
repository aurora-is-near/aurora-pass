import { AccessibilityProps, Text, View } from "react-native"

type ScreenReaderOnlyTextProps = AccessibilityProps & {
  children: string
}

export const ScreenReaderOnlyText = ({
  children,
  ...restProps
}: ScreenReaderOnlyTextProps) => (
  <View className="sr-only">
    <Text {...restProps}>{children}</Text>
  </View>
)
