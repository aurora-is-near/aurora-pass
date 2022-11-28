import { TouchableOpacity } from "react-native"
import Text from "./Text"

type Props = {
  children: string
  style?: "primary" | "secondary"
  onPress: () => void
  disabled?: boolean
}

const Button = ({ children, style = "primary", onPress, disabled }: Props) => {
  return (
    <TouchableOpacity
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 14,
        borderRadius: 15,
        backgroundColor: style === "primary" ? "#06B6D4" : "#fff",
        width: "100%",
        opacity: disabled ? 0.5 : 1,
      }}
      disabled={disabled}
      onPress={onPress}
    >
      <Text color={style === "primary" ? "reversed" : "highlight"} weight="700">
        {children}
      </Text>
    </TouchableOpacity>
  )
}

export default Button
