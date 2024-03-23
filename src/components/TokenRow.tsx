import { parseUnits } from "ethers/lib/utils"
import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../constants/theme"
import { Token } from "../types/custom"
import formatTokenPrice from "../utils/formatTokenPrice"
import TokenAmount from "./TokenAmount"
import TokenIcon from "./TokenIcon"
import { EIP155_CHAINS } from "../utils/EIP155Data"

export const TokenRow = ({
  token,
  onPress,
  last = false,
  showNetwork = false,
}: {
  token: Token
  onPress?: () => void
  last?: boolean
  showNetwork?: boolean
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
            backgroundColor: COLORS.gray[100],
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TokenIcon token={token} backgroundColor={COLORS.gray[300]} />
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
      {showNetwork && (
        <View
          style={{
            backgroundColor: COLORS.gray[300],
            borderRadius: SIZES.xs,
            paddingHorizontal: 6,
            paddingVertical: SIZES.xs,
          }}
        >
          <Text style={{ ...FONTS.sm, color: COLORS.gray[900] }}>
            {EIP155_CHAINS[token.chain]?.name}
          </Text>
        </View>
      )}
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
            color: COLORS.gray[900],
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
