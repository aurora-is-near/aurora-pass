import { useState } from "react"
import { Image, Pressable, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import { TokenType } from "../../types/custom"

const availableTokens: TokenType[] = [
  { name: "AURORA", amount: 417.87, icon: "" },
  {
    name: "ETH",
    amount: 0.542,
    icon: "",
  },
  {
    name: "USDT",
    amount: 54.31,
    icon: "",
  },
  {
    name: "PLY",
    amount: 8173.14,
    icon: "",
  },
  {
    name: "TRI",
    amount: 301.1,
    icon: "",
  },
]

const Token = ({ name, amount, icon, last }: TokenType & { last: boolean }) => (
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
      <Image
        source={require("../../assets/AuroraLogo.png")}
        style={{
          backgroundColor: "black",
          borderRadius: 9999,
          height: 32,
          width: 32,
          resizeMode: "contain",
        }}
      />
      <Text
        style={{
          ...FONTS.md,
          marginLeft: 8,
        }}
      >
        {name}
      </Text>
    </View>
    <View
      style={{
        alignItems: "flex-end",
      }}
    >
      <Text
        style={{
          ...FONTS.md,
        }}
      >
        {amount}
      </Text>
      <Text
        style={{
          ...FONTS.sm,
          color: COLORS.gray.dark,
        }}
      >
        ${amount * 2}
      </Text>
    </View>
  </View>
)

const Tokens = () => {
  const [showAllTokens, setShowAllTokens] = useState(false)

  const visibleTokens =
    !showAllTokens && availableTokens.length > 3
      ? availableTokens.slice(0, 3)
      : availableTokens
  const hiddenTokens =
    availableTokens.length > 3 ? availableTokens.slice(3) : []

  return (
    <View
      style={{
        padding: SIZES.spacing.lg,
        justifyContent: "space-between",
      }}
    >
      {visibleTokens.map((token, index) => {
        const isLast = index === visibleTokens.length - 1

        return <Token key={token.name} {...token} last={isLast} />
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
              <Image
                key={token.name}
                source={require("../../assets/AuroraLogo.png")}
                style={{
                  backgroundColor: "black",
                  borderRadius: 9999,
                  height: 24,
                  width: 24,
                  borderColor: COLORS.white,
                  borderWidth: 1,
                  resizeMode: "contain",
                  marginLeft: index === 0 ? 0 : -12,
                }}
              />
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
      ) : null}
    </View>
  )
}

export default Tokens
