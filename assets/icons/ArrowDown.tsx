import Svg, { Path } from "react-native-svg"

const ArrowDown = (props: any) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 12" {...props}>
    <Path
      d="M9.125 6.833 5.062 11m0 0L1 6.833M5.063 11V1"
      stroke="#012A1F"
      strokeWidth={1.3}
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ArrowDown
