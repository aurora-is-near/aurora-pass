import Svg, { Circle, Path } from "react-native-svg"

const AuroraInnovation = ({ className }: { className?: string }) => (
  <Svg fill="none" viewBox="0 0 44 44" className={className}>
    <Circle
      cx="22"
      cy="22"
      r="20"
      fill="#fff"
      stroke="#17A615"
      strokeWidth="3"
    />
    <Path
      d="M22 14.293a1.75 1.75 0 0 0-1.574.972l-4.948 9.896a1.75 1.75 0 0 0 .077 1.712c.323.522.883.834 1.497.834h9.896c.614 0 1.173-.312 1.496-.834a1.748 1.748 0 0 0 .078-1.712l-4.948-9.896A1.75 1.75 0 0 0 22 14.293Zm0-1.21c1.125 0 2.152.636 2.655 1.641l4.948 9.896a2.969 2.969 0 0 1-2.655 4.297h-9.896a2.969 2.969 0 0 1-2.655-4.297l4.948-9.896A2.968 2.968 0 0 1 22 13.084Z"
      fill="#17A615"
      stroke="#17A615"
    />
  </Svg>
)

export default AuroraInnovation
