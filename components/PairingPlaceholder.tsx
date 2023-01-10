import { View } from "react-native"
import { COLORS, SIZES } from "../constants/theme"

const PairingPlaceholder = () => (
  <View
    style={{
      height: 80,
      width: 80,
      marginRight: 10,
      borderRadius: SIZES.radius.lg,
      borderWidth: 1,
      borderColor: COLORS.green.darkMint,
      borderStyle: "dashed",
    }}
  />
)

export default PairingPlaceholder
