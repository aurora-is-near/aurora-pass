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
    return <SvgCssUri uri={token.logoURI} height="100%" width="100%" />
  }

  // Try to find an icon from token lists
  const allTokens = tokenLists ? Object.values(tokenLists).flat() : []
  const foundTokenLogoURI = allTokens.find(
    (t) => t.symbol === token.symbol && t.logoURI?.length
  )?.logoURI

  if (foundTokenLogoURI) {
    return <SvgCssUri uri={foundTokenLogoURI} height="100%" width="100%" />
  }

  return placeholder ?? null
}

export default TokenIcon
