import { Platform, StyleProp, StyleSheet, TouchableOpacity, View, ViewStyle } from "react-native"
import { COLORS, SIZES } from "../constants/theme"
import { ReactNode } from "react"
import XIcon from "../icons/XIcon";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Toast } from "./Toast";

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
  const navigation = useNavigation();

  const onClosePress = () => {
    navigation.goBack()
  }

  return (
    <SafeAreaView style={[
      styles.mainContainer,
      {
        backgroundColor: dark ? COLORS.black : COLORS.gray[100],
        paddingHorizontal: fullWidth ? 0 : SIZES.xl,
      },
      style
    ]}>
      {Platform.OS === 'ios' ? (
        <View style={styles.handleContainer}>
          <View
            style={[
              styles.handle, {
                backgroundColor: dark
                  ? COLORS.transparentWhite(500)
                  : COLORS.transparentBlack(200)
              },
            ]}
          />
        </View>
      ) : (
        <View style={[
          styles.crossContainer,
          { paddingHorizontal: fullWidth ? SIZES.xl : 0 }
        ]}>
          <TouchableOpacity
            style={[
              styles.crossCircle,
              { borderColor: dark ? COLORS.transparentWhite(700) : COLORS.gray[700] }
            ]}
            onPress={onClosePress}>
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
  mainContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: SIZES.xl,
    paddingTop: Platform.OS === 'android' ? SIZES.md : 0,
    paddingBottom: SIZES.lg,
    backgroundColor: COLORS.transparentBlack(200),
  },
  handleContainer: {
    zIndex: 1,
    position: "absolute",
    alignSelf: "center",
    alignItems: "center",
    width: "100%",
    top: SIZES.md,
  },
  crossContainer: {
    zIndex: 1,
    alignSelf: "center",
    alignItems: "flex-end",
    width: "100%",
    paddingLeft: SIZES.md,
    paddingBottom: SIZES.md,
  },
  crossCircle: {
    justifyContent: "center",
    alignItems: "center",
    padding: SIZES.sm,
    borderColor: COLORS.gray[700],
    borderWidth: 2,
    borderRadius: 40,
  },
  handle: {
    width: 36,
    borderRadius: SIZES.full,
    height: 5,
  },
})

export default ModalScreen
