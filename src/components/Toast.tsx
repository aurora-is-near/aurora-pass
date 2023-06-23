import React, { FunctionComponent, useState } from "react"
import ToastMessage, {
  BaseToast,
  ToastShowParams,
  ToastType,
} from "react-native-toast-message"
import { StyleSheet, Text, View } from "react-native"
import { ScreenReaderOnlyText } from "./ScreenReaderOnlyText"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import XIcon from "../icons/XIcon"
import CheckIcon from "../icons/CheckIcon"

type ThemedToastProps = {
  showLiveRegion: boolean
  accessibilityLiveRegion?: "assertive" | "none" | "polite"
  text1?: string
  text2?: string
  type?: ToastType
}

const getIcon = (type?: ToastType): (() => JSX.Element) => {
  switch (type) {
    case "success":
      return function () {
        return (
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: COLORS.green[300],
              },
            ]}
          >
            <CheckIcon color={COLORS.green[500]} style={styles.icon} />
          </View>
        )
      }
    case "error":
      return function () {
        return (
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: COLORS.red[300],
              },
            ]}
          >
            <XIcon color={COLORS.red[500]} style={styles.icon} />
          </View>
        )
      }
    case "warning":
      return function () {
        return (
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: COLORS.yellow[400],
              },
            ]}
          >
            <Text
              style={{
                ...FONTS.xl,
                fontWeight: FONTWEIGHTS.medium,
                color: COLORS.yellow[700],
              }}
            >
              !
            </Text>
          </View>
        )
      }
    default:
      return function () {
        return <></>
      }
  }
}

const ThemedToast: FunctionComponent<ThemedToastProps> = ({
  showLiveRegion,
  accessibilityLiveRegion = "assertive",
  text1,
  text2,
  type,
  ...rest
}) => {
  // to make the liveRegion read the content when the same modal is shown multiple times
  const text = showLiveRegion ? [text1, text2].join(" ") : ""

  return (
    <>
      <BaseToast
        {...rest}
        text1={text1}
        text2={text2}
        contentContainerStyle={styles.toastContent}
        text1Style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.normal }}
        text2Style={{ ...FONTS.md, color: COLORS.gray[700] }}
        text1NumberOfLines={2}
        text2NumberOfLines={2}
        renderLeadingIcon={getIcon(type)}
        style={[
          styles.toast,
          // Opening a web browser on Android for some reason causes an empty
          // toast to appear. For now hide it if no text content.
          { display: text1 ?? text2 ? "flex" : "none" },
        ]}
      />
      <ScreenReaderOnlyText accessibilityLiveRegion={accessibilityLiveRegion}>
        {text}
      </ScreenReaderOnlyText>
    </>
  )
}

export const Toast: FunctionComponent = () => {
  const [showLiveRegion, setShowLiveRegion] = useState(false)

  const toastConfig = {
    success: (props: ToastShowParams) => (
      <ThemedToast
        {...props}
        showLiveRegion={showLiveRegion}
        accessibilityLiveRegion="polite"
      />
    ),
    warning: (props: ToastShowParams) => (
      <ThemedToast {...props} showLiveRegion={showLiveRegion} />
    ),
    error: (props: ToastShowParams) => (
      <ThemedToast {...props} showLiveRegion={showLiveRegion} />
    ),
  }

  return (
    <ToastMessage
      config={toastConfig}
      position="bottom"
      onHide={() => setShowLiveRegion(false)}
      onShow={() => setShowLiveRegion(true)}
    />
  )
}

const styles = StyleSheet.create({
  icon: {
    height: SIZES.lg,
    width: SIZES.lg,
  },
  iconContainer: {
    alignItems: "center",
    borderRadius: SIZES.full,
    height: SIZES["3xl"],
    justifyContent: "center",
    width: SIZES["3xl"],
  },
  toast: {
    alignItems: "center",
    borderLeftWidth: 0,
    borderRadius: SIZES.lg,
    height: "auto",
    marginHorizontal: SIZES.lg,
    paddingLeft: SIZES.md,
    paddingRight: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  toastContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SIZES.md,
  },
})
