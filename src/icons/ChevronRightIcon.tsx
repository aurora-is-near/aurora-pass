import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ChevronRightIcon = ({ color, size, height, width }: IconProps) => (
  <Svg viewBox="0 0 8 13" height={size ?? height} width={size ?? width}>
    <Path
      d="m1.5 1.5 5 5-5 5"
      stroke={color}
      strokeWidth="1.5"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ChevronRightIcon
