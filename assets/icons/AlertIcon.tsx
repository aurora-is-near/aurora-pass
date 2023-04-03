import Svg, { Path } from "react-native-svg"
import { IconProps } from "../../types/custom"

const AlertIcon = ({ color, ...rest }: IconProps) => (
  <Svg
    stroke={color}
    fill={color}
    stroke-width="0"
    viewBox="0 0 512 512"
    {...rest}
  >
    <Path
      fill="none"
      strokeMiterlimit="10"
      strokeWidth="32"
      d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z"
    />
    <Path
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="32"
      d="M250.26 166.05 256 288l5.73-121.95a5.74 5.74 0 0 0-5.79-6h0a5.74 5.74 0 0 0-5.68 6z"
    />
    <Path d="M256 367.91a20 20 0 1 1 20-20 20 20 0 0 1-20 20z" stroke="none" />
  </Svg>
)

export default AlertIcon
