import { Pressable, PressableProps, Text, View } from "react-native"
import { PropsWithChildren } from "react"
import clsx from "clsx"
import useTheme from "../hooks/useTheme"
import ChevronRightIconSm from "../icons/ChevronRightIconSm"
import ExternalLinkIcon from "../icons/ExternalLinkIcon"

type SettingsButtonProps = PropsWithChildren<PressableProps> & {
  icon?: React.ElementType
  destructive?: boolean
  external?: boolean
  showBorder?: boolean
  isAuroraIcon?: boolean
}

const SettingsButton = ({
  children,
  icon: Icon,
  destructive = false,
  external = false,
  showBorder = false,
  isAuroraIcon = false,
  ...rest
}: SettingsButtonProps) => {
  const theme = useTheme()
  const hasIcon = !!Icon

  return (
    <Pressable
      className={clsx(
        "flex-row items-center justify-between px-4 bg-white",
        hasIcon ? "py-3" : "py-4",
        showBorder && "border-b border-slate-200"
      )}
      {...rest}
    >
      <View className="flex-row items-center gap-x-2.5">
        {hasIcon && (
          <View
            className={clsx(
              "items-center justify-center flex-shrink-0 w-10 h-10 rounded-full",
              isAuroraIcon ? "bg-green-900" : "bg-slate-200"
            )}
          >
            {Icon && (
              <Icon height={20} width={20} color={theme.colors.slate[900]} />
            )}
          </View>
        )}
        <Text
          className={clsx(
            "text-base leading-none font-sans-medium",
            destructive ? "text-rose-600" : "text-slate-900"
          )}
        >
          {children}
        </Text>
      </View>
      {external ? (
        <ExternalLinkIcon
          height={20}
          width={20}
          color={theme.colors.slate[500]}
        />
      ) : (
        <ChevronRightIconSm
          height={16}
          width={16}
          color={theme.colors.slate[500]}
        />
      )}
    </Pressable>
  )
}

export default SettingsButton
