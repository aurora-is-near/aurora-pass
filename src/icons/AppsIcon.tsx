import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const AppsIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 24 24"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 3.6a1.8 1.8 0 0 0-1.8 1.8v4.8A1.8 1.8 0 0 0 3 12h7.2a1.8 1.8 0 0 0 1.8-1.8V5.4a1.8 1.8 0 0 0-1.8-1.8H3ZM16.2 6a1.8 1.8 0 0 0-1.8 1.8v8.4a1.8 1.8 0 0 0 1.8 1.8H21a1.8 1.8 0 0 0 1.8-1.8V7.8A1.8 1.8 0 0 0 21 6h-4.8Zm-12 8.4a1.8 1.8 0 0 0-1.8 1.8v2.4a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-2.4a1.8 1.8 0 0 0-1.8-1.8H4.2Z"
      fill={color}
    />
  </Svg>
)

export default AppsIcon
