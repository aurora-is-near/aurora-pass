import { View } from "react-native"
import { SIZES } from "../constants/theme"

const PullTab = ({ light }: { light?: boolean }) => (
  <View
    style={{
      position: "absolute",
      alignSelf: "center",
      alignItems: "center",
      width: "100%",
      top: 8,
    }}
  >
    <View
      style={{
        width: 36,
        backgroundColor: light ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.2)",
        borderRadius: SIZES.radius.full,
        height: 5,
      }}
    />
  </View>
)

export default PullTab
