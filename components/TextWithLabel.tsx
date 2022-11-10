import { View, Text } from "react-native"

type Props = {
  text: string
  label: string
}

const TextWithLabel = ({ text, label }: Props) => (
  <View
    style={{
      flexDirection: "row",
      marginBottom: 10,
    }}
  >
    <Text style={{ width: "25%", fontWeight: "600" }}>{label}</Text>
    <Text style={{ flexShrink: 1 }}>{text}</Text>
  </View>
)

export default TextWithLabel
