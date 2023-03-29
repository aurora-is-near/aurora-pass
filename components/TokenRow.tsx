import { parseUnits } from "ethers/lib/utils"
import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS } from "../constants/theme"
import { Token } from "../types/custom"
import formatTokenPrice from "../utils/formatTokenPrice"
import TokenAmount from "./TokenAmount"
import TokenIcon from "./TokenIcon"

export const TokenRow = ({
  token,
  onPress,
  last = false,
}: {
  token: Token
  onPress?: () => void
  last?: boolean
}) => {
  const Tag = onPress ? Pressable : View

  return (
    <Tag
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: last ? 0 : 8,
      }}
      onPress={onPress}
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
    </Tag>
  )
}

export default TokenRow
