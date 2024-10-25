import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const CopyIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill={color}
    strokeWidth="0"
    viewBox="0 0 24 24"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M20 2H10c-1.103 0-2 .897-2 2v4H4c-1.103 0-2 .897-2 2v10c0 1.103.897 2 2 2h10c1.103 0 2-.897 2-2v-4h4c1.103 0 2-.897 2-2V4c0-1.103-.897-2-2-2zM4 20V10h10l.002 10H4zm16-6h-4v-4c0-1.103-.897-2-2-2h-4V4h10v10z"
      stroke="none"
    />
  </Svg>
)

export default CopyIcon
