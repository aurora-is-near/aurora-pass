import Svg, { Path } from "react-native-svg"
import { IconPropsWithoutColor } from "../types/custom"

type Props = IconPropsWithoutColor & {
  grayscale?: boolean
}

const AvatarIcon2 = ({ size, height, width, grayscale }: Props) => (
  <Svg
    fill="none"
    viewBox="0 0 40 40"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M20 40c11.046 0 20-8.954 20-20S31.046 0 20 0 0 8.954 0 20s8.954 20 20 20Z"
      fill={grayscale ? "#E2E8F0" : "#DCFBDC"}
    />
    <Path
      d="M7.527 11.696c0 6.96 5.642 12.603 12.602 12.603s12.602-5.643 12.602-12.603"
      stroke={grayscale ? "#94A3B8" : "#20DE1C"}
      strokeWidth="4.96"
      strokeMiterlimit="10"
    />
    <Path
      d="M33.557 34.7a21.281 21.281 0 0 0-13.556-4.85c-5.147 0-9.869 1.82-13.558 4.85 0 0 4.842 5.3 13.558 5.3 8.715 0 13.556-5.3 13.556-5.3Z"
      fill={grayscale ? "#0F172A" : "#0E680D"}
    />
  </Svg>
)

export default AvatarIcon2
