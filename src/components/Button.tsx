import { Children, ReactNode } from "react"
import { Pressable, Text, View } from "react-native"
import clsx from "clsx"
import Spinner from "./Spinner"

export type ButtonType =
  | "primary"
  | "secondary"
  | "dark"
  | "outline"
  | "outline-white"
  | "destructive"

type Props = {
  children: ReactNode | string
  type?: ButtonType
  size?: "xs" | "sm" | "md" | "lg"
  onPress: () => void
  loading?: boolean
  disabled?: boolean
  className?: string
  [key: string]: any
}

const Button = ({
  children,
  type = "primary",
  size = "lg",
  onPress,
  loading,
  disabled,
  className,
  ...rest
}: Props) => {
  return (
    <Pressable
      className={clsx(
        "px-3 rounded-lg items-center justify-center",
        {
          "h-8": size === "xs",
          "h-9": size === "sm",
          "h-11": size === "md",
          "h-12": size === "lg",
          "bg-green-400": type === "primary",
          "bg-slate-200": type === "secondary",
          "bg-transparent border border-black/40": type === "outline",
          "bg-transparent border border-white/40": type === "outline-white",
          "bg-slate-900": type === "dark",
          "bg-rose-500": type === "destructive",
          "opacity-50": disabled,
        },
        className
      )}
      onPress={onPress}
      disabled={disabled || loading}
      {...rest}
    >
      <View
        className={clsx(
          "flex-1 flex-row items-center justify-center gap-x-2.5",
          {
            "opacity-0": loading,
          }
        )}
      >
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            return (
              <Text
                className={clsx("font-sans-medium", {
                  "text-base leading-6": ["md", "lg"].includes(size),
                  "text-sm leading-5": ["xs", "sm"].includes(size),
                  "text-slate-900": [
                    "primary",
                    "secondary",
                    "outline",
                  ].includes(type),
                  "text-white": [
                    "dark",
                    "destructive",
                    "outline-white",
                  ].includes(type),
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
          <Spinner
            color="#0f172a"
            sizeClassName={size === "xs" ? "size-4" : "size-5"}
          />
        </View>
      )}
    </Pressable>
  )
}

export default Button
