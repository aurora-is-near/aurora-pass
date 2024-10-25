import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ChevronRightIconSm = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 14 14"
    fill="none"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.49686 6.69064C9.66771 6.8615 9.66771 7.13851 9.49686 7.30936L5.12186 11.6844C4.95101 11.8552 4.674 11.8552 4.50314 11.6844C4.33229 11.5135 4.33229 11.2365 4.50314 11.0656L8.56878 7L4.50314 2.93436C4.33229 2.7635 4.33229 2.4865 4.50314 2.31564C4.674 2.14479 4.95101 2.14479 5.12186 2.31564L9.49686 6.69064Z"
      fill={color}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ChevronRightIconSm
