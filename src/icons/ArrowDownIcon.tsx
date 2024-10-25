import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ArrowDownIcon = ({ color, size, height, width }: IconProps) => (
  <Svg viewBox="0 0 10 12" height={size ?? height} width={size ?? width}>
    <Path
      d="M9.125 6.833 5.062 11m0 0L1 6.833M5.063 11V1"
      stroke={color}
      strokeWidth={1.3}
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ArrowDownIcon
