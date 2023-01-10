import Svg, { Path } from "react-native-svg"

const ArrowUp = (props: any) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 12" {...props}>
    <Path
      d="M9.125 5.167 5.062 1m0 0L1 5.167M5.063 1v10"
      strokeWidth={1.3}
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ArrowUp
