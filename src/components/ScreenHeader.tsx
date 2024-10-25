import { NativeStackHeaderProps } from "@react-navigation/native-stack"
import { Pressable, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import ArrowLeftSmIcon from "../icons/ArrowLeftSmIcon"
import useTheme from "../hooks/useTheme"
import Container from "./Container"

const ScreenHeader = ({
  navigation,
  route,
  options,
}: NativeStackHeaderProps) => {
  const theme = useTheme()
  const title = options.title ?? route.name

  return (
    <View className="bg-slate-50">
      <SafeAreaView edges={["top", "left", "right"]}>
        <Container className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            {navigation.canGoBack() && (
              <Pressable
                onPress={navigation.goBack}
                aria-label="Go back"
                className="p-2.5 -ml-2.5"
              >
                <ArrowLeftSmIcon
                  height={20}
                  width={20}
                  color={theme.colors.slate[900]}
                />
              </Pressable>
            )}
            <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
              {title}
            </Text>
          </View>
        </Container>
      </SafeAreaView>
    </View>
  )
}

export default ScreenHeader
