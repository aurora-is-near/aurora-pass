import Svg, { Path } from "react-native-svg"
import { IconProps } from "../../types/custom"

const XIcon = ({ color, rest }: IconProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" {...rest}>
    <Path
      d="M1 11 11 1M1 1l10 10"
      stroke={color}
      strokeWidth="1.25"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default XIcon
