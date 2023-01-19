import { useState } from "react"
import { Image, Pressable, Text, TextInput, View } from "react-native"
import { format } from "date-fns"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import SearchIcon from "../../assets/icons/Search"
import ChevronRight from "../../assets/icons/ChevronRight"
import { capitalizeFirstLetter } from "../../utils/helpers"

const statusColors = {
  pending: COLORS.green.darkMint,
  completed: COLORS.gray.dark,
  failed: COLORS.red,
}

const transactions = [
  {
    id: "1",
    type: "swap",
    fromToken: "AURORA",
    toToken: "ETH",
    amount: 0.5432,
    status: "pending",
    date: new Date(),
    exchange: "Uniswap",
  },
  {
    id: "2",
    type: "send",
    token: "AURORA",
    amount: 1000,
    status: "completed",
    date: new Date(),
  },
  {
    id: "3",
    type: "swap",
    fromToken: "AURORA",
    toToken: "ETH",
    amount: 100.432,
    status: "completed",
    date: new Date(),
    exchange: "Trisolaris",
  },
]

const Transactions = () => {
  const [searchValue, setSearchValue] = useState("")

  return (
    <View
      style={{
        marginTop: SIZES.spacing["2xl"],
        paddingBottom: SIZES.spacing.lg,
        paddingHorizontal: SIZES.spacing.lg,
      }}
    >
      <Text
        style={{
          ...FONTS.lg,
        }}
      >
        Recent transactions
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginTop: SIZES.spacing.md,
          backgroundColor: COLORS.gray.mid,
          borderRadius: SIZES.radius.sm,
          paddingHorizontal: SIZES.spacing.sm,
        }}
      >
        <SearchIcon
          color={COLORS.black}
          style={{
            height: 14,
            width: 14,
          }}
        />
        <TextInput
          onChangeText={setSearchValue}
          value={searchValue}
          placeholder="Search..."
          placeholderTextColor={COLORS.gray.dark}
          style={{
            padding: SIZES.spacing.sm,
            ...FONTS.md,
            lineHeight: 0,
          }}
        />
      </View>
      <View
        style={{
          marginTop: SIZES.spacing.sm,
          paddingBottom: SIZES.spacing.md,
        }}
      >
        {transactions.map((transaction, index) => {
          const isLast = index === transactions.length - 1

          return (
            <Pressable
              key={transaction.id}
              onPress={() => console.log("go to transaction")}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: SIZES.spacing.md,
                borderBottomWidth: isLast ? 0 : 1,
                borderColor: COLORS.gray.mid,
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Image
                  source={require("../../assets/AuroraLogo.png")}
                  style={{
                    backgroundColor: "black",
                    borderRadius: SIZES.radius.sm,
                    height: 36,
                    width: 36,
                    resizeMode: "contain",
                  }}
                />
                <View
                  style={{
                    marginLeft: SIZES.spacing.sm,
                  }}
                >
                  <Text
                    style={{
                      ...FONTS.md,
                    }}
                  >
                    {transaction.type === "swap"
                      ? `${transaction.fromToken} to ${transaction.toToken}`
                      : `${capitalizeFirstLetter(transaction.type)} ${
                          transaction.token
                        }`}
                  </Text>
                  <Text
                    style={{
                      ...FONTS.sm,
                      lineHeight: 0,
                      color:
                        statusColors[
                          transaction.status as keyof typeof statusColors
                        ],
                    }}
                  >
                    {transaction.status === "completed"
                      ? format(transaction.date, "MMM dd")
                      : capitalizeFirstLetter(transaction.status)}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    borderRadius: SIZES.radius.sm,
                    backgroundColor: COLORS.green.light,
                    paddingHorizontal: SIZES.spacing.sm,
                    paddingVertical: SIZES.spacing.xs,
                  }}
                >
                  <Text
                    style={{
                      ...FONTS.sm,
                      color: COLORS.green.dark,
                    }}
                  >
                    {transaction.type === "swap"
                      ? `${transaction.amount} ${transaction.toToken}`
                      : transaction.amount}
                  </Text>
                </View>
                <ChevronRight
                  color={COLORS.gray.dark}
                  style={{
                    marginLeft: SIZES.spacing.sm,
                    height: 12,
                    width: 12,
                  }}
                />
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default Transactions
