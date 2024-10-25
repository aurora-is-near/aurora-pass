import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ArrowUpIcon = ({ color, size, height, width }: IconProps) => (
  <Svg viewBox="0 0 10 12" height={size ?? height} width={size ?? width}>
    <Path
      d="M9.125 5.167 5.062 1m0 0L1 5.167M5.063 1v10"
      stroke={color}
      strokeWidth={1.3}
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ArrowUpIcon
