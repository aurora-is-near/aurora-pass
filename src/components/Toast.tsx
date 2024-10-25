import { FunctionComponent, ReactNode, useState } from "react"
import ToastMessage, {
  BaseToast,
  ToastShowParams,
  ToastType,
} from "react-native-toast-message"
import { Text, View } from "react-native"
import clsx from "clsx"
import { cssInterop } from "nativewind"
import { ScreenReaderOnlyText } from "./ScreenReaderOnlyText"
import useTheme from "../hooks/useTheme"
import XIcon from "../icons/XIcon"
import CheckIcon from "../icons/CheckIcon"

type ThemedToastProps = {
  showLiveRegion: boolean
  accessibilityLiveRegion?: "assertive" | "none" | "polite"
  text1?: string
  text2?: string
  type?: ToastType
}

cssInterop(BaseToast, {
  className: {
    target: "style",
  },
  contentContainerClassName: {
    target: "contentContainerStyle",
  },
  text1ClassName: {
    target: "text1Style",
  },
  text2ClassName: {
    target: "text2Style",
  },
})

const IconContainer = ({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) => (
  <View
    className={clsx(
      "items-center justify-center w-8 h-8 rounded-full",
      className
    )}
  >
    {children}
  </View>
)

const SuccessIcon = () => {
  const { colors } = useTheme()

  return (
    <IconContainer className="bg-green-300">
      <CheckIcon color={colors.green[800]} height={12} width={12} />
    </IconContainer>
  )
}

const ErrorIcon = () => {
  const { colors } = useTheme()

  return (
    <IconContainer className="bg-rose-200">
      <XIcon color={colors.rose[600]} height={12} width={12} />
    </IconContainer>
  )
}

const WarningIcon = () => (
  <IconContainer className="bg-yellow-50">
    <Text className="mt-1 text-lg leading-none text-yellow-800 font-sans-medium">
      !
    </Text>
  </IconContainer>
)

const NoIcon = () => <></>

const getIcon = (type?: ToastType): (() => JSX.Element) => {
  switch (type) {
    case "success":
      return SuccessIcon
    case "error":
      return ErrorIcon
    case "warning":
      return WarningIcon
    default:
      return NoIcon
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
        text1NumberOfLines={2}
        text2NumberOfLines={2}
        renderLeadingIcon={getIcon(type)}
        // @ts-ignore
        className={clsx(
          "items-center rounded-xl bg-white p-3 border border-l border-l-slate-200 border-slate-200 h-full",
          // Opening a web browser on Android for some reason causes an empty
          // toast to appear. For now hide it if no text content.
          text1 ?? text2 ? "flex" : "hidden"
        )}
        contentContainerClassName="px-3 items-center"
        text1ClassName="text-base text-slate-900 leading-tight font-sans-medium"
        text2ClassName="text-xs text-slate-500 leading-tight mt-0.5"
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
      onPress={() => {
        ToastMessage.hide()
      }}
    />
  )
}
