import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ClockIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 25 24"
    fill="none"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12.2499 21.5999C17.5518 21.5999 21.8499 17.3018 21.8499 11.9999C21.8499 6.69797 17.5518 2.3999 12.2499 2.3999C6.94797 2.3999 2.6499 6.69797 2.6499 11.9999C2.6499 17.3018 6.94797 21.5999 12.2499 21.5999ZM12.9999 5.9999C12.9999 5.58569 12.6641 5.2499 12.2499 5.2499C11.8357 5.2499 11.4999 5.58569 11.4999 5.9999V11.9999C11.4999 12.4141 11.8357 12.7499 12.2499 12.7499H17.0499C17.4641 12.7499 17.7999 12.4141 17.7999 11.9999C17.7999 11.5857 17.4641 11.2499 17.0499 11.2499H12.9999V5.9999Z"
      fill={color}
    />
  </Svg>
)

export default ClockIcon
