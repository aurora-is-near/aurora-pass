import Svg, { Circle, Path } from "react-native-svg"

const AuroraMainnet = ({ className }: { className?: string }) => (
  <Svg fill="none" viewBox="0 0 40 40" className={className}>
    <Circle cx="20" cy="20" r="20" fill="#111827" />
    <Path
      d="M20 12.293a1.75 1.75 0 0 0-1.574.972l-4.948 9.896a1.75 1.75 0 0 0 .077 1.712c.323.522.883.834 1.497.834h9.896c.614 0 1.173-.312 1.496-.834a1.748 1.748 0 0 0 .078-1.712l-4.948-9.896A1.75 1.75 0 0 0 20 12.293Zm0-1.21c1.125 0 2.152.636 2.655 1.641l4.948 9.896a2.969 2.969 0 0 1-2.655 4.297h-9.896a2.969 2.969 0 0 1-2.655-4.297l4.948-9.896A2.968 2.968 0 0 1 20 11.084Z"
      fill="#5DEB5A"
      stroke="#5DEB5A"
    />
  </Svg>
)

export default AuroraMainnet
