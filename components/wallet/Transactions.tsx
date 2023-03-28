import { useState, useCallback } from "react"
import { useFocusEffect } from "@react-navigation/native"
import {
  StyleSheet,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native"
import { format } from "date-fns"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import SearchIcon from "../../assets/icons/SearchIcon"
import ChevronRightIcon from "../../assets/icons/ChevronRightIcon"
import { capitalizeFirstLetter } from "../../utils/helpers"
import { getTransactions } from "../../utils/localTransactions"
import ArrowUpIcon from "../../assets/icons/ArrowUpIcon"
import ArrowDownIcon from "../../assets/icons/ArrowDownIcon"
import ArrowRightIcon from "../../assets/icons/ArrowRightIcon"
import TokenAmount from "../TokenAmount"
import { SavedTransaction } from "../../types/custom"

const Transactions = () => {
  const [searchValue, setSearchValue] = useState("")
  const [transactions, setTransactions] = useState<SavedTransaction[]>([])

  useFocusEffect(
    useCallback(() => {
      ;(async () => {
        const transactions = await getTransactions()
        setTransactions(transactions)
      })()
    }, [])
  )

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Recent transactions</Text>
      <View style={styles.searchInput}>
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
          style={styles.searchText}
        />
      </View>

      <View style={styles.transactionsContainer}>
        {transactions.map((transaction, index) => {
          const isLast = index === transactions.length - 1

          return (
            <Pressable
              key={index}
              onPress={() => console.log("go to transaction")}
              style={{
                ...styles.transactionRow,
                borderBottomWidth: isLast ? 0 : 1,
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View style={styles.transactionIconContainer}>
                  {transaction.type === "send" ? (
                    <ArrowUpIcon
                      color={COLORS.black}
                      style={{
                        height: 16,
                        width: 13,
                      }}
                    />
                  ) : transaction.type === "receive" ? (
                    <ArrowDownIcon
                      color={COLORS.black}
                      style={{
                        height: 16,
                        width: 13,
                      }}
                    />
                  ) : (
                    <Image
                      source={
                        transaction.dappIcon
                          ? { uri: transaction.dappIcon }
                          : require("../../assets/AuroraLogo.png")
                      }
                      style={styles.transactionIcon}
                    />
                  )}
                </View>
                <View
                  style={{
                    marginLeft: SIZES.spacing.sm,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    {transaction.type === "swap" ? (
                      <>
                        <Text style={styles.transactionText}>
                          {transaction.fromToken?.symbol}
                        </Text>
                        <ArrowRightIcon
                          color={COLORS.black}
                          style={{
                            marginHorizontal: SIZES.spacing.xs,
                            height: 8,
                            width: 8,
                          }}
                        />
                        <Text style={styles.transactionText}>
                          {transaction.toToken?.symbol}
                        </Text>
                      </>
                    ) : transaction.type === "send" ||
                      transaction.type === "receive" ? (
                      <Text style={styles.transactionText}>
                        {`${capitalizeFirstLetter(transaction.type)} ${
                          transaction.token?.symbol
                        }`}
                      </Text>
                    ) : (
                      <Text style={styles.transactionText}>
                        {transaction.dappName}:{" "}
                        {transaction.parsedData?.name ??
                          (transaction.tx.to
                            ? "function call"
                            : "deploy contract")}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.transactionStatusText}>
                    {transaction.status === "succeded"
                      ? format(Date.parse(transaction.date), "MMM dd")
                      : capitalizeFirstLetter(transaction.status)}
                  </Text>
                </View>
              </View>
              {transaction.type !== "dapp" && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      ...styles.transactionAmountContainer,
                      backgroundColor:
                        transaction.type === "receive" ||
                        transaction.toToken?.symbol === "AURORA"
                          ? COLORS.green.light
                          : COLORS.gray.mid,
                    }}
                  >
                    <Text style={styles.transactionAmountText}>
                      {transaction.type === "send" ? (
                        <>
                          -
                          <TokenAmount
                            amount={transaction.amount!}
                            decimals={transaction.token?.decimals}
                          ></TokenAmount>{" "}
                          {transaction.token?.symbol}
                        </>
                      ) : transaction.type === "receive" ? (
                        <>
                          <TokenAmount
                            amount={transaction.amount!}
                            decimals={transaction.token?.decimals}
                          ></TokenAmount>{" "}
                          {transaction.token?.symbol}
                        </>
                      ) : transaction.type === "swap" ? (
                        <>
                          <TokenAmount
                            amount={transaction.toAmount!}
                            decimals={transaction.toToken?.decimals}
                          ></TokenAmount>{" "}
                          {transaction.toToken?.symbol}
                        </>
                      ) : null}
                    </Text>
                  </View>
                  <ChevronRightIcon
                    color={COLORS.gray.dark}
                    style={{
                      marginLeft: SIZES.spacing.sm,
                      height: 12,
                      width: 12,
                    }}
                  />
                </View>
              )}
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default Transactions

const styles = StyleSheet.create({
  container: {
    marginTop: SIZES.spacing["2xl"],
    paddingBottom: SIZES.spacing.lg,
    paddingHorizontal: SIZES.spacing.lg,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
  },
  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.spacing.md,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: SIZES.spacing.sm,
  },
  searchText: {
    ...FONTS.md,
    padding: SIZES.spacing.sm,
    lineHeight: 0,
  },
  transactionsContainer: {
    marginTop: SIZES.spacing.sm,
    paddingBottom: SIZES.spacing.md,
  },
  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.spacing.md,
    borderColor: COLORS.gray.mid,
  },
  transactionIconContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.sm,
    height: 36,
    width: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionIcon: {
    backgroundColor: COLORS.black,
    borderRadius: SIZES.radius.sm,
    height: 36,
    width: 36,
    resizeMode: "contain",
  },
  transactionText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
  },
  transactionStatusText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: 0,
    color: COLORS.gray.dark,
  },
  transactionAmountContainer: {
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: SIZES.spacing.sm,
    paddingVertical: SIZES.spacing.xs,
  },
  transactionAmountText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.green.dark,
  },
})
