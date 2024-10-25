import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ExclamationCircleIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 36 36"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M18 0C8.053 0 0 8.053 0 18s8.053 18 18 18 18-8.053 18-18c0-9.853-8.053-18-18-18Zm-2.558 9A2.547 2.547 0 0 1 18 6.442 2.547 2.547 0 0 1 20.558 9v9.474A2.547 2.547 0 0 1 18 21.032a2.547 2.547 0 0 1-2.558-2.558V9ZM18 29.558c-1.61 0-3.032-1.326-3.032-3.032 0-1.61 1.327-3.031 3.032-3.031 1.61 0 3.032 1.326 3.032 3.031-.095 1.706-1.422 3.032-3.032 3.032Z"
      fill={color}
    />
  </Svg>
)

export default ExclamationCircleIcon
