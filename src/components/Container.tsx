import { FunctionComponent, ReactNode } from "react"
import { View } from "react-native"
import clsx from "clsx"

type ContainerSize = "sm" | "md" | "lg"

const MAX_WIDTH_CLASSNAMES: Record<ContainerSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
}

interface ContainerProps {
  children: ReactNode
  className?: string
  size?: ContainerSize
}

const Container: FunctionComponent<ContainerProps> = ({
  children,
  className,
  size = "md",
}: ContainerProps) => {
  return (
    <View
      className={clsx(
        "px-4 mx-auto w-full",
        MAX_WIDTH_CLASSNAMES[size],
        className
      )}
    >
      {children}
    </View>
  )
}

export default Container
