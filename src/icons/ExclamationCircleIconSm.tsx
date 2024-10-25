import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const ExclamationCircleIconSm = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 21 20"
    fill="none"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M18.5 10C18.5 14.4183 14.9183 18 10.5 18C6.08172 18 2.5 14.4183 2.5 10C2.5 5.58172 6.08172 2 10.5 2C14.9183 2 18.5 5.58172 18.5 10ZM10.5 5C10.9142 5 11.25 5.33579 11.25 5.75V10.25C11.25 10.6642 10.9142 11 10.5 11C10.0858 11 9.75 10.6642 9.75 10.25V5.75C9.75 5.33579 10.0858 5 10.5 5ZM10.5 15C11.0523 15 11.5 14.5523 11.5 14C11.5 13.4477 11.0523 13 10.5 13C9.94771 13 9.5 13.4477 9.5 14C9.5 14.5523 9.94771 15 10.5 15Z"
      fill={color}
    />
  </Svg>
)

export default ExclamationCircleIconSm
