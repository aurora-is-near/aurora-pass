import { Path, Svg } from "react-native-svg"
import { IconProps } from "../types/custom"

const ArrowsLeftRight = ({ color, ...rest }: IconProps) => (
  <Svg fill="none" viewBox="0 0 32 33" {...rest}>
    <Path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M3.293 23.207a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L6.414 21.5H22a1 1 0 1 1 0 2H6.414l4.293 4.293a1 1 0 0 1-1.414 1.414l-6-6ZM9 10.5a1 1 0 0 1 1-1h15.586l-4.293-4.293a1 1 0 0 1 1.414-1.414l6 6a1 1 0 0 1 0 1.414l-6 6a1 1 0 0 1-1.414-1.414l4.293-4.293H10a1 1 0 0 1-1-1Z"
      fill={color}
    />
  </Svg>
)

export default ArrowsLeftRight
