import { FunctionComponent, ReactNode } from "react"
import { View, ViewProps, ViewStyle } from "react-native"
import clsx from "clsx"

type ContainerSize = "sm" | "md" | "lg"

const MAX_WIDTH_CLASSNAMES: Record<ContainerSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
}

interface ContainerProps extends ViewProps {
  children: ReactNode
  className?: string
  size?: ContainerSize
  style?: ViewStyle
}

const Container: FunctionComponent<ContainerProps> = ({
  children,
  className,
  size = "md",
  style,
  ...rest
}: ContainerProps) => {
  return (
    <View
      className={clsx(
        "px-4 mx-auto w-full",
        MAX_WIDTH_CLASSNAMES[size],
        className
      )}
      style={style}
      {...rest}
    >
      {children}
    </View>
  )
}

export default Container
