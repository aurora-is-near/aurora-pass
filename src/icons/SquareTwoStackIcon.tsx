import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const SquareTwoStackIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 24 24"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 6a3 3 0 0 1 3-3h8.25a3 3 0 0 1 3 3v1.5H18a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3h-7.5a3 3 0 0 1-3-3v-.75H6a3 3 0 0 1-3-3V6Zm4.5 9.75V10.5a3 3 0 0 1 3-3h5.25V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8.25a1.5 1.5 0 0 0 1.5 1.5h1.5Zm3-6.75A1.5 1.5 0 0 0 9 10.5V18a1.5 1.5 0 0 0 1.5 1.5H18a1.5 1.5 0 0 0 1.5-1.5v-7.5A1.5 1.5 0 0 0 18 9h-7.5Z"
      fill={color}
    />
  </Svg>
)

export default SquareTwoStackIcon
