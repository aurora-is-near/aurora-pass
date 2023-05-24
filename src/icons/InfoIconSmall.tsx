import { Path, Svg } from "react-native-svg"
import { IconProps } from "../types/custom"

const InfoIconSmall = ({ color, ...rest }: IconProps) => (
  <Svg fill={color} strokeWidth="0" viewBox="0 0 1024 1024" {...rest}>
    <Path
      d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm32 664c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V456c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272zm-32-344a48.01 48.01 0 0 1 0-96 48.01 48.01 0 0 1 0 96z"
      stroke="none"
    />
  </Svg>
)

export default InfoIconSmall
