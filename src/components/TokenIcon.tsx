import { SvgCssUri } from "react-native-svg"
import EthIcon from "../icons/EthIcon"
import { Token } from "../types/custom"

type TokenIconProps = {
  token: Token
  backgroundColor?: string
}

const TokenIcon = ({ token, backgroundColor }: TokenIconProps) =>
  token.symbol === "ETH" ? (
    <EthIcon
      style={{
        height: "100%",
        width: "100%",
      }}
    />
  ) : (
    <SvgCssUri
      uri={token.logoURI}
      height="100%"
      width="100%"
      style={{ backgroundColor }}
    />
  )

export default TokenIcon
