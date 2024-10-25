import Svg, { Path } from "react-native-svg"
import { IconProps } from "../types/custom"

const CopyIconSolid = ({ color, size, height, width }: IconProps) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M2.40002 5.0999C2.40002 3.60873 3.60886 2.3999 5.10002 2.3999H12.9C14.3912 2.3999 15.6 3.60873 15.6 5.0999V6.5999H11.1C8.61474 6.5999 6.60002 8.61462 6.60002 11.0999V15.5999H5.10002C3.60886 15.5999 2.40002 14.3911 2.40002 12.8999V5.0999Z"
      fill={color}
    />
    <Path
      d="M11.1 8.3999C9.60886 8.3999 8.40002 9.60873 8.40002 11.0999V18.8999C8.40002 20.3911 9.60886 21.5999 11.1 21.5999H18.9C20.3912 21.5999 21.6 20.3911 21.6 18.8999V11.0999C21.6 9.60873 20.3912 8.3999 18.9 8.3999H11.1Z"
      fill={color}
    />
  </Svg>
)

export default CopyIconSolid
