import { LinearGradient } from "expo-linear-gradient"
import { TouchableOpacity } from "react-native"
import Text from "./Text"

type Props = {
  children: string
  size?: "sm" | "md"
  style?: "primary" | "secondary" | "transparent"
  onPress: () => void
  disabled?: boolean
}

const Button = ({
  children,
  style = "primary",
  onPress,
  disabled,
  size = "md",
}: Props) => {
  return (
    <TouchableOpacity
      style={{
        position: "relative",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        borderRadius: size === "sm" ? 8 : 14,
        backgroundColor: style === "secondary" ? "#fff" : "transparent",
        width: "100%",
        opacity: disabled ? 0.5 : 1,
      }}
      disabled={disabled}
      onPress={onPress}
    >
      {style === "primary" && (
        <LinearGradient
          colors={["#78D64B", "#FDFC47"]}
          start={{
            x: 1,
            y: 0.5,
          }}
          end={{
            x: 0.3,
            y: 0.2,
          }}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
          }}
        />
      )}
      <Text
        size={size}
        color={style === "transparent" ? "secondary" : "reversed"}
        weight="700"
        style={{
          paddingVertical: size === "sm" ? 12 : 18,
        }}
      >
        {children}
      </Text>
    </TouchableOpacity>
  )
}

export default Button
