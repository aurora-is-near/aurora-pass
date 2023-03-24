import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { SvgCssUri } from "react-native-svg"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import useBalances from "../../hooks/useBalances"
import { Token } from "../../types/custom"
import { parseUnits } from "ethers/lib/utils"
import TokenAmount from "../TokenAmount"
import EthIcon from "../../assets/icons/EthIcon"
import formatTokenPrice from "../../utils/formatTokenPrice"
import ChevronUpIcon from "../../assets/icons/ChevronUpIcon"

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

const TokenRow = ({ token, last }: { token: Token; last: boolean }) => (
  <View
    style={{
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: last ? 0 : 8,
    }}
  >
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          height: 32,
          width: 32,
          borderRadius: 9999,
          backgroundColor: COLORS.gray.light,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TokenIcon token={token} />
      </View>
      <Text
        style={{
          ...FONTS.md,
          marginLeft: 8,
        }}
      >
        {token.symbol}
      </Text>
    </View>
    <View
      style={{
        alignItems: "flex-end",
      }}
    >
      <Text style={FONTS.md}>
        <TokenAmount
          amount={token.balance}
          decimals={token.decimals}
          digits={
            token.balance.lt(parseUnits("0.0001", token.decimals))
              ? 6
              : undefined
          }
        />
      </Text>
      <Text
        style={{
          ...FONTS.sm,
          color: COLORS.gray.dark,
          height: 18,
        }}
      >
        {token ? formatTokenPrice(token) : ""}
      </Text>
    </View>
  </View>
)

const Tokens = () => {
  const { balances } = useBalances()
  const [showAllTokens, setShowAllTokens] = useState(false)

  const visibleTokens =
    !showAllTokens && balances.length > 3 ? balances.slice(0, 3) : balances
  const hiddenTokens = balances.length > 3 ? balances.slice(3) : []

  return (
    <View
      style={{
        padding: SIZES.spacing.lg,
        justifyContent: "space-between",
      }}
    >
      {visibleTokens.map((token, index) => {
        const isLast = index === visibleTokens.length - 1

        return <TokenRow key={index} token={token} last={isLast} />
      })}

      {!showAllTokens && hiddenTokens.length > 0 ? (
        <Pressable
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingTop: 8,
          }}
          onPress={() => setShowAllTokens(true)}
        >
          <View
            style={{
              flexDirection: "row",
            }}
          >
            {hiddenTokens.slice(0, 3).map((token, index) => (
              <View
                key={token.symbol}
                style={{
                  backgroundColor: COLORS.gray.light,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 9999,
                  height: 24,
                  width: 24,
                  borderColor: COLORS.white,
                  borderWidth: 1,
                  marginLeft: index === 0 ? 0 : -12,
                }}
              >
                <TokenIcon token={token} />
              </View>
            ))}
          </View>
          <Text
            style={{
              ...FONTS.md,
              marginLeft: 6,
            }}
          >
            {hiddenTokens.length} more...
          </Text>
        </Pressable>
      ) : showAllTokens ? (
        <Pressable
          style={{
            paddingTop: 10,
            paddingBottom: 5,
            marginTop: 5,
            flexDirection: "row",
            alignItems: "center",
          }}
          onPress={() => setShowAllTokens(false)}
        >
          <ChevronUpIcon
            color={COLORS.gray.dark}
            style={{
              height: 14,
              width: 14,
            }}
          />
          <Text
            style={{
              ...FONTS.md,
              marginLeft: SIZES.spacing.sm,
            }}
          >
            Show less
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export default Tokens
