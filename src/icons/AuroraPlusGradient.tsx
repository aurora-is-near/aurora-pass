import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg"
import { IconPropsWithoutColor } from "../types/custom"

const AuroraPlusGradient = ({ size, height, width }: IconPropsWithoutColor) => (
  <Svg
    fill="none"
    viewBox="0 0 20 20"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10 3.125c.345 0 .625.28.625.625v5.625h5.625a.625.625 0 1 1 0 1.25h-5.625v5.625a.625.625 0 1 1-1.25 0v-5.625H3.75a.625.625 0 1 1 0-1.25h5.625V3.75c0-.345.28-.625.625-.625Z"
      fill="url(#a)"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8.542 3.75a1.458 1.458 0 0 1 2.917 0v4.792h4.791a1.458 1.458 0 0 1 0 2.916H11.46v4.792a1.458 1.458 0 0 1-2.917 0v-4.792H3.75a1.458 1.458 0 1 1 0-2.916h4.792V3.75ZM10 9.926a.838.838 0 0 1-.073.074.83.83 0 0 1 .073.074.843.843 0 0 1 .074-.074.851.851 0 0 1-.074-.074Z"
      fill="url(#b)"
    />
    <Defs>
      <LinearGradient
        id="a"
        x1="2.292"
        y1="2.292"
        x2="17.709"
        y2="17.708"
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#5DEB5A" />
        <Stop offset="1" stopColor="#FDFC47" />
      </LinearGradient>
      <LinearGradient
        id="b"
        x1="2.292"
        y1="2.292"
        x2="17.709"
        y2="17.708"
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#5DEB5A" />
        <Stop offset="1" stopColor="#FDFC47" />
      </LinearGradient>
    </Defs>
  </Svg>
)

export default AuroraPlusGradient
