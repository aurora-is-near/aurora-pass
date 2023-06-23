import {
  Platform,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native"
import { ReactNode } from "react"
import { useNavigation } from "@react-navigation/native"
import { SafeAreaView } from "react-native-safe-area-context"
import XIcon from "../icons/XIcon"
import { COLORS, SIZES } from "../constants/theme"
import { Toast } from "./Toast"

type ModalScreenProps = {
  dark?: boolean
  fullWidth?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

const ModalScreen = ({
  dark,
  children,
  style,
  fullWidth,
}: ModalScreenProps) => {
  const navigation = useNavigation()

  const onClosePress = () => {
    navigation.goBack()
  }

  return (
    <SafeAreaView
      style={[
        styles.mainContainer,
        {
          backgroundColor: dark ? COLORS.black : COLORS.gray[100],
          paddingHorizontal: fullWidth ? 0 : SIZES.xl,
        },
        style,
      ]}
    >
      {Platform.OS === "ios" ? (
        <View style={styles.handleContainer}>
          <View
            style={[
              styles.handle,
              {
                backgroundColor: dark
                  ? COLORS.transparentWhite(500)
                  : COLORS.transparentBlack(200),
              },
            ]}
          />
        </View>
      ) : (
        <View
          style={[
            styles.crossContainer,
            { paddingHorizontal: fullWidth ? SIZES.xl : 0 },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.crossCircle,
              {
                borderColor: dark
                  ? COLORS.transparentWhite(700)
                  : COLORS.gray[700],
              },
            ]}
            onPress={onClosePress}
          >
            <XIcon
              color={dark ? COLORS.transparentWhite(800) : COLORS.gray[800]}
              width={16}
              height={16}
            />
          </TouchableOpacity>
        </View>
      )}
      {children}
      {/*
        Include an instance of the Toast component to show toasts within modals.
        https://github.com/calintamas/react-native-toast-message/blob/HEAD/docs/modal-usage.md
      */}
      <Toast />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  crossCircle: {
    alignItems: "center",
    borderColor: COLORS.gray[700],
    borderRadius: 40,
    borderWidth: 2,
    justifyContent: "center",
    padding: SIZES.sm,
  },
  crossContainer: {
    alignItems: "flex-end",
    alignSelf: "center",
    paddingBottom: SIZES.md,
    paddingLeft: SIZES.md,
    width: "100%",
    zIndex: 1,
  },
  handle: {
    borderRadius: SIZES.full,
    height: 5,
    width: 36,
  },
  handleContainer: {
    alignItems: "center",
    alignSelf: "center",
    position: "absolute",
    top: SIZES.md,
    width: "100%",
    zIndex: 1,
  },
  mainContainer: {
    alignItems: "center",
    backgroundColor: COLORS.transparentBlack(200),
    flex: 1,
    paddingBottom: SIZES.lg,
    paddingHorizontal: SIZES.xl,
    paddingTop: Platform.OS === "android" ? SIZES.md : 0,
  },
})

export default ModalScreen
