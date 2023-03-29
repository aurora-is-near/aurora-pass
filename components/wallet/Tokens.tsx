import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import useBalances from "../../hooks/useBalances"
import ChevronUpIcon from "../../assets/icons/ChevronUpIcon"
import TokenRow from "../TokenRow"
import TokenIcon from "../TokenIcon"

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
                  borderRadius: SIZES.radius.full,
                  overflow: "hidden",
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
