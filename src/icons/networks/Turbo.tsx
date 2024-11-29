import { Image } from "react-native"

const Turbo = ({ className }: { className?: string }) => (
  <Image
    className={className}
    source={require("../../images/turbo.png")}
    style={{
      height: "100%",
      width: "100%",
      resizeMode: "contain",
    }}
  />
)

export default Turbo
