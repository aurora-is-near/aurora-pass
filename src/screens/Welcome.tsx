import {
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { Keyboard } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import { navigate } from "../utils/RootNavigation"
import { ReactNode, useState } from "react"
import Animated, { FadeInRight, FadeOutLeft } from "react-native-reanimated"
import Logo from "../components/Logo"
import FileIcon from "../icons/FileIcon"

const Info = ({
  iconSrc,
  children,
}: {
  iconSrc: string
  children: ReactNode
}) => <View></View>

const Welcome = () => {
  const [step, setStep] = useState(0)

  const next = () => setStep((prev) => Math.min(Math.max(prev + 1, 0), 2))

  return (
    <SafeAreaView style={styles.container}>
      <View>
        {step === 0 && (
          <Animated.View exiting={FadeOutLeft}>
            <Logo>
              <FileIcon color={COLORS.white} />
            </Logo>
            <Text style={styles.heading}>Step 0</Text>
          </Animated.View>
        )}
        {step === 1 && (
          <Animated.View
            exiting={FadeOutLeft}
            entering={FadeInRight.delay(100)}
          >
            <Text>Step 1</Text>
          </Animated.View>
        )}
        {step === 2 && (
          <Animated.View entering={FadeInRight.delay(100)}>
            <Text>Step 2</Text>
          </Animated.View>
        )}
      </View>

      <View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          {[0, 1, 2].map((i) => {
            const active = i === step

            return (
              <View
                key={i}
                style={{
                  height: SIZES.md,
                  width: SIZES.md,
                  marginHorizontal: SIZES.xs,
                  borderRadius: SIZES.full,
                  backgroundColor: active
                    ? COLORS.green[500]
                    : COLORS.gray[500],
                }}
              />
            )
          })}
        </View>
        <Button style={{ marginTop: SIZES["2xl"] }} onPress={next}>
          Next
        </Button>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray[400],
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES.xl,
    fontWeight: FONTWEIGHTS.normal,
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    color: COLORS.gray[700],
    maxWidth: 250,
  },
  inputContainer: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.gray[500],
    height: 200,
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  input: {
    ...FONTS.md,
    height: "100%",
    width: "100%",
  },
})

export default Welcome
