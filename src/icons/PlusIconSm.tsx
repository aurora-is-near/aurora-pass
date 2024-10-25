import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const PlusIconSm = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 32 32"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M16 5a1 1 0 0 1 1 1v9h9a1 1 0 1 1 0 2h-9v9a1 1 0 1 1-2 0v-9H6a1 1 0 1 1 0-2h9V6a1 1 0 0 1 1-1Z"
      fill={color}
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default PlusIconSm
