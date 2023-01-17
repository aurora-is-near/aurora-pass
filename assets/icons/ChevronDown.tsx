import Svg, { Path } from "react-native-svg"

const ChevronDown = (props: any) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 6" {...props}>
    <Path
      d="M9 1 5 5 1 1"
      strokeWidth="1.5"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ChevronDown
