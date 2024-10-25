import Svg, { Path } from "react-native-svg"
import { IconPropsWithoutColor } from "../types/custom"

const AvatarIcon3 = ({ size, height, width }: IconPropsWithoutColor) => (
  <Svg
    fill="none"
    viewBox="0 0 32 32"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M16 32c8.837 0 16-7.163 16-16S24.837 0 16 0 0 7.163 0 16s7.163 16 16 16Z"
      fill="#FFF1E6"
    />
    <Path
      d="M26.846 27.76A17.025 17.025 0 0 0 16 23.88a17.025 17.025 0 0 0-10.846 3.88S9.028 32 16 32c6.972 0 10.845-4.24 10.845-4.24Z"
      fill="#CC6111"
    />
    <Path
      d="M12.082 17.512a5.119 5.119 0 1 0 0-7.238"
      stroke="#FFAA64"
      strokeWidth="4.44"
      strokeMiterlimit="10"
    />
  </Svg>
)

export default AvatarIcon3
