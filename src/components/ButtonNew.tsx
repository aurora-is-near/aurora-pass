import { Children, ReactElement } from "react"
import { Pressable, Text, View } from "react-native"
import clsx from "clsx"
import Spinner from "./Spinner"

type Child = string | ReactElement

type Props = {
  children: Child | Child[]
  type?: "primary" | "secondary" | "dark"
  onPress: () => void
  loading?: boolean
  disabled?: boolean
  className?: string
}

const ButtonNew = ({
  children,
  type = "primary",
  onPress,
  loading,
  disabled,
  className,
}: Props) => {
  return (
    <Pressable
      className={clsx(
        "px-3 rounded-lg items-center justify-center h-12",
        {
          "bg-green-400": type === "primary",
          "bg-slate-200": type === "secondary",
          "bg-slate-900": type === "dark",
          "opacity-50": disabled,
        },
        className
      )}
      onPress={onPress}
      disabled={disabled || loading}
    >
      <View
        className={clsx(
          "w-full flex-row items-center justify-center gap-x-2.5",
          {
            "opacity-0": loading,
          }
        )}
      >
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            return (
              <Text
                className={clsx("text-base leading-6 font-sans-medium", {
                  "text-slate-900": ["primary", "secondary"].includes(type),
                  "text-white": type === "dark",
                })}
              >
                {child}
              </Text>
            )
          } else {
            return child
          }
        })}
      </View>
      {loading && (
        <View className="absolute">
          <Spinner color="#0f172a" />
        </View>
      )}
    </Pressable>
  )
}

export default ButtonNew
