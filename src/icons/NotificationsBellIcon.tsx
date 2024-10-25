import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const NotificationsBellIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    fill="none"
    viewBox="0 0 80 80"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M16.858 12.907a3 3 0 0 0-4.626-3.821 35.88 35.88 0 0 0-7.426 15.302 3 3 0 1 0 5.866 1.263 29.88 29.88 0 0 1 6.186-12.744ZM67.767 9.086a3 3 0 1 0-4.626 3.821c3 3.633 5.16 7.98 6.186 12.744a3 3 0 1 0 5.865-1.263 35.879 35.879 0 0 0-7.425-15.302Z"
      fill={color}
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M40 8C26.745 8 16 18.745 16 32c0 7.547-1.815 14.66-5.03 20.937a3 3 0 0 0 2.06 4.305c4.272.887 8.617 1.567 13.027 2.03C26.7 66.408 32.697 72 40 72s13.3-5.592 13.943-12.728a131.76 131.76 0 0 0 13.026-2.03 3 3 0 0 0 2.06-4.305A45.792 45.792 0 0 1 64 32C64 18.745 53.256 8 40 8Zm0 58a8.003 8.003 0 0 1-7.803-6.227 133.988 133.988 0 0 0 15.606 0A8.003 8.003 0 0 1 40 66Z"
      fill={color}
    />
  </Svg>
)

export default NotificationsBellIcon
