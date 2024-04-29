import { SvgCssUri } from "react-native-svg/css"
import EthIcon from "../icons/EthIcon"
import { COLORS } from "../constants/theme"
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
    <SvgCssUri
      uri={token.logoURI}
      height="100%"
      width="100%"
      style={{ backgroundColor: COLORS.gray[300] }}
    />
  )

export default TokenIcon
