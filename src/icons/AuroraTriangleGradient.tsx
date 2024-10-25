import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg"
import { IconPropsWithoutColor } from "../types/custom"

const AuroraTriangleGradient = ({
  size,
  height,
  width,
}: IconPropsWithoutColor) => (
  <Svg
    fill="none"
    viewBox="0 0 20 21"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      d="M10 3.46a1.75 1.75 0 0 0-1.573.972l-4.948 9.896a1.75 1.75 0 0 0 .076 1.711c.323.523.883.835 1.497.835h9.896c.614 0 1.174-.312 1.497-.835a1.748 1.748 0 0 0 .077-1.711l-4.948-9.896A1.75 1.75 0 0 0 10 3.459Zm0-1.21c1.125 0 2.153.635 2.656 1.641l4.948 9.896a2.969 2.969 0 0 1-2.656 4.296H5.052a2.969 2.969 0 0 1-2.655-4.296L7.345 3.89A2.968 2.968 0 0 1 10 2.25Z"
      fill="url(#a)"
      stroke="url(#b)"
    />
    <Defs>
      <LinearGradient
        id="a"
        x1="17.917"
        y1="2.25"
        x2="2.084"
        y2="18.083"
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#5DEB5A" />
        <Stop offset="1" stopColor="#FDFC47" />
      </LinearGradient>
      <LinearGradient
        id="b"
        x1="17.917"
        y1="2.25"
        x2="2.084"
        y2="18.083"
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#5DEB5A" />
        <Stop offset="1" stopColor="#FDFC47" />
      </LinearGradient>
    </Defs>
  </Svg>
)

export default AuroraTriangleGradient
