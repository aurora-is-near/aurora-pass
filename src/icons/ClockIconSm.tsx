import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ClockIconSm = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 16 16"
    fill={color}
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      d="M1 8a7 7 0 1 1 14 0A7 7 0 0 1 1 8Zm7.75-4.25a.75.75 0 0 0-1.5 0V8c0 .414.336.75.75.75h3.25a.75.75 0 0 0 0-1.5h-2.5v-3.5Z"
      clipRule="evenodd"
    />
  </Svg>
)

export default ClockIconSm
