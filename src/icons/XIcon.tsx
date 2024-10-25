import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const XIcon = ({ color, size, height, width }: IconProps) => (
  <Svg viewBox="0 0 12 12" height={size ?? height} width={size ?? width}>
    <Path
      d="M1 11 11 1M1 1l10 10"
      stroke={color}
      strokeWidth="1.5"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default XIcon
