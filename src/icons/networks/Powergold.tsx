import Svg, { ClipPath, Defs, G, Path } from "react-native-svg"

const Powergold = ({ className }: { className?: string }) => (
  <Svg fill="none" viewBox="0 0 42 40" className={className}>
    <G clipPath="url(#a)">
      <Path
        d="M40.625 20c0-11.045-8.954-20-20-20s-20 8.955-20 20c0 11.046 8.954 20 20 20s20-8.954 20-20Z"
        fill="#2C73F0"
      />
      <Path
        d="M27.709 11.187a2.517 2.517 0 0 0-2.517-2.516h-3.355a2.517 2.517 0 0 0-2.517 2.516v2.202a2.517 2.517 0 0 1-2.517 2.517h-2.411a2.516 2.516 0 0 0-2.517 2.516v3.356a2.517 2.517 0 0 0 2.517 2.516h2.412a2.516 2.516 0 0 1 2.516 2.517v1.573a2.517 2.517 0 0 0 2.517 2.516h3.355a2.517 2.517 0 0 0 2.517-2.516v-3.356a2.516 2.516 0 0 0-2.517-2.516H22.78a2.517 2.517 0 0 1-2.516-2.517v-.42a2.516 2.516 0 0 1 2.516-2.516h2.412a2.517 2.517 0 0 0 2.517-2.516v-3.356Z"
        fill="#fff"
      />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill="#fff" d="M0 0h41.25v40H0z" />
      </ClipPath>
    </Defs>
  </Svg>
)

export default Powergold
