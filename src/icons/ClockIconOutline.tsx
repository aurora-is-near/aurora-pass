import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ClockIconOutline = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 24 24"
    stroke={color}
    height={size ?? height}
    width={size ?? width}
    strokeWidth="1.5"
    fill="none"
  >
    <Path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
    />
  </Svg>
)

export default ClockIconOutline
