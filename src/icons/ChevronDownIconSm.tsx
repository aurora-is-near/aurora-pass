import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ChevronDownIconSm = ({ color, ...rest }: IconProps) => (
  <Svg fill="none" viewBox="0 0 14 14" {...rest}>
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.31 9.497a.438.438 0 0 1-.62 0L2.317 5.122a.438.438 0 0 1 .618-.619L7 8.57l4.066-4.066a.438.438 0 0 1 .618.619L7.31 9.497Z"
      fill={color}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ChevronDownIconSm
