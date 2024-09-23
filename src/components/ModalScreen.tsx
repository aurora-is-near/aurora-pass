import { Platform, Pressable, View } from "react-native"
import { ReactNode } from "react"
import { useNavigation } from "@react-navigation/native"
import {
  Edges,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context"
import clsx from "clsx"
import XIcon from "../icons/XIcon"
import { COLORS } from "../constants/theme"
import { Toast } from "./Toast"

type ModalScreenProps = {
  dark?: boolean
  fullHeight?: boolean
  children: ReactNode
  className?: string
  onClosePress?: () => void
}

const ModalScreen = ({
  dark,
  fullHeight,
  children,
  className,
  onClosePress,
}: ModalScreenProps) => {
  const navigation = useNavigation()
  const { top } = useSafeAreaInsets()
  const iOS = Platform.OS === "ios"

  const handleClosePress = () => {
    if (onClosePress) {
      onClosePress()
      return
    }

    console.log(navigation.getState()?.routes)

    navigation.goBack()
  }

  const edges = fullHeight
    ? (["left", "right"] as Edges)
    : iOS
    ? (["left", "right", "bottom"] as Edges)
    : (["left", "right", "bottom", "top"] as Edges)

  return (
    <SafeAreaView
      edges={edges}
      className={clsx(
        "relative flex-1",
        dark ? "bg-slate-800" : "bg-white",
        !fullHeight && "pt-8",
        className
      )}
    >
      {iOS ? (
        <View className="absolute z-10 self-center top-3">
          <View
            className={clsx(
              "rounded-full h-[5] w-9",
              dark ? "bg-slate-50" : "bg-slate-800"
            )}
          />
        </View>
      ) : (
        <Pressable
          onPress={handleClosePress}
          aria-label="Close"
          className={clsx(
            "absolute right-4 z-10 items-center self-end justify-center w-10 h-10 rounded-full",
            dark ? "bg-slate-700" : "bg-slate-100"
          )}
          style={{ top: top + 4 }}
        >
          <XIcon
            color={dark ? COLORS.slate[300] : COLORS.slate[600]}
            width={16}
            height={16}
          />
        </Pressable>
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

export default ModalScreen
