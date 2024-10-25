import Svg, { Path } from "react-native-svg"
import { IconPropsWithoutColor } from "../types/custom"

const AvatarIcon = ({ size, height, width }: IconPropsWithoutColor) => (
  <Svg
    viewBox="0 0 32 32"
    fill="none"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16345 0 0 7.16344 0 16C0 24.8366 7.16345 32 16 32Z"
      fill="#DCFBDC"
    />
    <Path
      d="M26.8456 27.7599C23.8948 25.3355 20.1176 23.8801 16.0005 23.8801C11.883 23.8801 8.10548 25.3358 5.15454 27.7606C5.15454 27.7606 9.02803 32 16.0005 32C22.973 32 26.8456 27.7599 26.8456 27.7599Z"
      fill="#0E680D"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.0327 11.0733C12.4511 5.54353 20.2571 5.67407 22.4933 11.2817L22.5015 11.3021L25.5 19.2614L21.2726 20.8892L18.2909 12.9745C17.541 11.1338 14.9686 11.0965 14.17 12.9227L13.6088 14.2057L10.6373 21L6.5 19.1506L9.47154 12.3563L10.0327 11.0733C10.0327 11.0733 10.0327 11.0733 10.0327 11.0733Z"
      fill="#20DE1C"
    />
  </Svg>
)

export default AvatarIcon
