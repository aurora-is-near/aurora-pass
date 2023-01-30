import { useState } from "react"
import { Image, Pressable, Text, TextInput, View } from "react-native"
import { format } from "date-fns"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import SearchIcon from "../../assets/icons/Search"
import ChevronRight from "../../assets/icons/ChevronRight"
import { capitalizeFirstLetter } from "../../utils/helpers"
import ArrowUp from "../../assets/icons/ArrowUp"
import ArrowDown from "../../assets/icons/ArrowDown"
import ArrowRight from "../../assets/icons/ArrowRight"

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
    fromToken: "ETH",
    toToken: "AURORA",
    amount: 100.432,
    status: "completed",
    date: new Date(),
    exchange: "Trisolaris",
  },
  {
    id: "4",
    type: "receive",
    token: "AURORA",
    amount: 500,
    status: "completed",
    date: new Date(),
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
          ...FONTS.xl,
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
                {transaction.type === "send" ? (
                  <View
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: SIZES.radius.sm,
                      height: 36,
                      width: 36,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ArrowUp
                      color={COLORS.black}
                      style={{
                        height: 16,
                        width: 13,
                      }}
                    />
                  </View>
                ) : transaction.type === "receive" ? (
                  <View
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: SIZES.radius.sm,
                      height: 36,
                      width: 36,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ArrowDown
                      color={COLORS.black}
                      style={{
                        height: 16,
                        width: 13,
                      }}
                    />
                  </View>
                ) : (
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
                )}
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
                    {transaction.type === "swap" ? (
                      <>
                        {transaction.fromToken}{" "}
                        <ArrowRight
                          color={COLORS.black}
                          style={{
                            height: 8,
                            width: 8,
                          }}
                        />{" "}
                        {transaction.toToken}
                      </>
                    ) : (
                      `${capitalizeFirstLetter(transaction.type)} ${
                        transaction.token
                      }`
                    )}
                  </Text>
                  <Text
                    style={{
                      ...FONTS.sm,
                      lineHeight: 0,
                      color: COLORS.gray.dark,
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
                    {transaction.type === "send" && `-${transaction.amount}`}
                    {transaction.type === "receive" && transaction.amount}
                    {transaction.type === "swap"
                      ? transaction.toToken === "AURORA"
                        ? transaction.amount
                        : `${transaction.amount} ${transaction.toToken}`
                      : null}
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
