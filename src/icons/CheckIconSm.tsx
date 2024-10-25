import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const CheckIconSm = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 16 16"
    fill={color}
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
    />
  </Svg>
)

export default CheckIconSm
