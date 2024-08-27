import { SvgCssUri } from "react-native-svg/css"
import { ReactNode } from "react"
import EthIcon from "../icons/EthIcon"
import { Token, TokenInfo } from "../types/custom"
import useBalances from "../hooks/useBalances"
import AuroraTokenIcon from "../icons/AuroraTokenIcon"

const TokenIcon = ({
  token,
  placeholder,
}: {
  token: Token | TokenInfo
  placeholder?: ReactNode
}) => {
  const { tokenLists } = useBalances()

  if (token.symbol === "AURORA") {
    return <AuroraTokenIcon className="size-full" />
  }

  if (token.symbol === "ETH") {
    return <EthIcon className="size-full" />
  }

  if (token.logoURI) {
    return <SvgCssUri uri={token.logoURI} className="size-full" />
  }

  // Try to find an icon from token lists
  const allTokens = tokenLists ? Object.values(tokenLists).flat() : []
  const foundTokenLogoURI = allTokens.find(
    (t) => t.symbol === token.symbol
  )?.logoURI

  if (foundTokenLogoURI) {
    return <SvgCssUri uri={foundTokenLogoURI} className="size-full" />
  }

  return placeholder ?? null
}

export default TokenIcon
