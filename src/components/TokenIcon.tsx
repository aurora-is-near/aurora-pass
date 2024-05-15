import { SvgCssUri } from "react-native-svg/css"
import EthIcon from "../icons/EthIcon"
import { Token } from "../types/custom"

const TokenIcon = ({ token }: { token: Token }) =>
  token.symbol === "ETH" ? (
    <EthIcon
      style={{
        height: "100%",
        width: "100%",
      }}
    />
  ) : (
    <SvgCssUri uri={token.logoURI} height="100%" width="100%" />
  )

export default TokenIcon
