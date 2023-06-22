import Svg, { Circle, Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ExclamationIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 24 24" {...rest}>
    <Circle
      fill={color}
      cx="12"
      cy="19"
      r="2"
    />
    <Path
      fill={color}
      d="M10 3h4v12h-4z"
    />
  </Svg>
)

export default ExclamationIcon
