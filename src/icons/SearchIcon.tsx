import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const SearchIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 21 20"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.5 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2.5 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2.5 9Z"
      fill={color}
    />
  </Svg>
)

export default SearchIcon
