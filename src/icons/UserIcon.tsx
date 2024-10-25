import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const UserIcon = ({ color, size, height, width }: IconProps) => (
  <Svg viewBox="0 0 20 20" height={size ?? height} width={size ?? width}>
    <Path
      d="M16.856 17.279A9.972 9.972 0 0 0 20 10c0-5.523-4.477-10-10-10S0 4.477 0 10a9.972 9.972 0 0 0 3.144 7.279A9.965 9.965 0 0 0 10 20a9.965 9.965 0 0 0 6.856-2.721ZM3.995 15.961A7.678 7.678 0 0 1 10 13.077a7.678 7.678 0 0 1 6.005 2.884 8.435 8.435 0 0 1-6.005 2.5 8.435 8.435 0 0 1-6.005-2.5Zm9.851-9.038a3.846 3.846 0 1 1-7.692 0 3.846 3.846 0 0 1 7.692 0Z"
      fill={color}
      fillRule="nonzero"
    />
  </Svg>
)

export default UserIcon
