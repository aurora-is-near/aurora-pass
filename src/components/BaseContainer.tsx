import React, { FunctionComponent, ReactNode } from "react"
import { StyleProp, useWindowDimensions, View, ViewStyle } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { SIZES } from "../constants/theme"

type BaseContainerSize = "small" | "medium" | "large"

const CONTAINER_SIZES: Record<BaseContainerSize, number> = {
  small: 500,
  medium: 600,
  large: 700,
}

interface BaseContainerProps {
  children: ReactNode
  style?: StyleProp<Omit<ViewStyle, "aspectRatio">>
  size?: BaseContainerSize
}

export const BaseContainer: FunctionComponent<BaseContainerProps> = ({
  children,
  style,
  size,
}: BaseContainerProps) => {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()

  return (
    <View
      style={[
        style,
        {
          marginLeft: "auto",
          marginRight: "auto",
          maxWidth: size ? CONTAINER_SIZES[size] : undefined,
          width: width - SIZES.xl * 2,
        },
      ]}
    >
      {children}
    </View>
  )
}
