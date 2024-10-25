import { Path, Svg } from "react-native-svg"
import { IconProps } from "../types/custom"

const EnvelopeIcon = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 24 24"
    fill={color}
    height={size ?? height}
    width={size ?? width}
  >
    <Path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
    <Path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
  </Svg>
)

export default EnvelopeIcon
