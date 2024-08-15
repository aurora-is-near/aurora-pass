import Svg, { Path, Rect } from "react-native-svg"
import { IconProps } from "../types/custom"

const ScanIconSm = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 24 24" fill="none" {...rest}>
    <Path
      d="M15.66 20h1.957A2.383 2.383 0 0 0 20 17.617V15.66m0-7.32V6.383A2.383 2.383 0 0 0 17.617 4H15.66M8.34 20H6.383A2.383 2.383 0 0 1 4 17.617V15.66m0-7.32V6.383A2.383 2.383 0 0 1 6.383 4H8.34"
      stroke={color}
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <Rect x="5" y="11" width="14" height="2" rx="1" fill={color} />
  </Svg>
)

export default ScanIconSm
