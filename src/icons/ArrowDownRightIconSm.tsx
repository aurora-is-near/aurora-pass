import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ArrowDownRightIconSm = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 16 16"
    fill={color}
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      d="M4.22 4.22a.75.75 0 0 0 0 1.06l5.22 5.22H5.75a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 .75-.75v-5.5a.75.75 0 0 0-1.5 0v3.69L5.28 4.22a.75.75 0 0 0-1.06 0Z"
      clipRule="evenodd"
    />
  </Svg>
)

export default ArrowDownRightIconSm
