import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const PlusIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 28 28"
    fill="none"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14 4.375C14.4832 4.375 14.875 4.76675 14.875 5.25V13.125H22.75C23.2332 13.125 23.625 13.5168 23.625 14C23.625 14.4832 23.2332 14.875 22.75 14.875H14.875V22.75C14.875 23.2332 14.4832 23.625 14 23.625C13.5168 23.625 13.125 23.2332 13.125 22.75V14.875H5.25C4.76675 14.875 4.375 14.4832 4.375 14C4.375 13.5167 4.76675 13.125 5.25 13.125H13.125V5.25C13.125 4.76675 13.5168 4.375 14 4.375Z"
      fill={color}
    />
  </Svg>
)

export default PlusIcon
