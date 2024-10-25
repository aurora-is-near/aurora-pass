import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ArrowDownTrayIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 24 24"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M12.9 3.3a.9.9 0 0 0-1.8 0v10.336L7.555 9.882a.9.9 0 1 0-1.309 1.236l5.1 5.4a.9.9 0 0 0 1.309 0l5.1-5.4a.9.9 0 0 0-1.309-1.236L12.9 13.636V3.3Z"
      fill={color}
    />
    <Path
      d="M4.2 15.3a.9.9 0 1 0-1.8 0v3a3.3 3.3 0 0 0 3.3 3.3h12.6a3.3 3.3 0 0 0 3.3-3.3v-3a.9.9 0 0 0-1.8 0v3a1.5 1.5 0 0 1-1.5 1.5H5.7a1.5 1.5 0 0 1-1.5-1.5v-3Z"
      fill={color}
    />
  </Svg>
)

export default ArrowDownTrayIcon
