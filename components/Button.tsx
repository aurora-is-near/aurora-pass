import { Text, TouchableOpacity } from "react-native"

type Props = {
  children: string
  onPress: () => void
}

const Button = ({ children, onPress }: Props) => {
  return (
    <TouchableOpacity
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 10,
        borderRadius: 5,
        backgroundColor: "#06B6D4",
        width: "100%",
      }}
      onPress={onPress}
    >
      <Text
        style={{
          color: "white",
          fontSize: 18,
          fontWeight: "600",
        }}
      >
        {children}
      </Text>
    </TouchableOpacity>
  )
}

export default Button
