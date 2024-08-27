import { useCallback, useEffect, useMemo, useState } from "react"
import { Linking, StyleSheet, Text, View } from "react-native"
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native"
import { utils } from "ethers"
import { RootStackParamList } from "../components/Screens"
import { COLORS, SIZES } from "../constants/theme"
import { SavedTransaction, WalletTransaction } from "../types/custom"
import { getTransaction } from "../utils/localTransactions"
import TransactionIcon from "../components/wallet/TransactionIcon"
import TransactionTypeText from "../components/wallet/TransactionTypeText"
import TransactionStatusText from "../components/wallet/TransactionStatusText"
import TransactionAmount from "../components/wallet/TransactionAmount"
import { getTransactionSymbol, midTruncate } from "../utils/helpers"
import TransactionRow from "../components/wallet/TransactionRow"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import ModalScreen from "../components/ModalScreen"
import Container from "../components/Container"
import TransactionDate from "../components/wallet/TransactionDate"
import AvatarIcon from "../icons/AvatarIcon"
import TokenAmount from "../components/TokenAmount"
import AvatarIcon3 from "../icons/AvatarIcon3"
import ArrowDownIconSm from "../icons/ArrowDownIconSm"
import TransactionStatusIcon from "../components/wallet/TransactionStatusIcon"
import TokenIcon from "../components/TokenIcon"
import ButtonNew from "../components/ButtonNew"
import ExternalLinkIcon from "../icons/ExternalLinkIcon"
import ArrowRepeatIcon from "../icons/ArrowRepeatIcon"
import { ParamList } from "../utils/RootNavigation"

type TransactionRouteProp = RouteProp<RootStackParamList, "Transaction">

const Transaction = () => {
  const route = useRoute<TransactionRouteProp>()
  const [transaction, setTransaction] = useState<SavedTransaction>()
  const { navigate } = useNavigation<NavigationProp<ParamList>>()

  const loadTransaction = useCallback(async () => {
    setTransaction(await getTransaction(route.params.hash))
  }, [route.params.hash])

  useEffect(() => {
    loadTransaction()
  }, [loadTransaction])

  const chainId = useMemo(() => {
    if (!transaction?.tx?.chainId) {
      return null
    }

    return `eip155:${transaction?.tx?.chainId}` as TEIP155Chain
  }, [transaction?.tx?.chainId])

  const explorerLink = useMemo(() => {
    if (!chainId || !transaction?.hash) {
      return null
    }

    return `${EIP155_CHAINS[chainId].explorer}/tx/${transaction.hash}`
  }, [transaction, chainId])

  if (!transaction) {
    return null
  }

  const gasPrice = (transaction.tx as WalletTransaction)?.gasPrice ?? null
  const isSendReceive = ["send", "receive"].includes(transaction.type)

  const transactionFromAmount = transaction.amount ?? transaction.fromAmount
  const transactionFromDecimals =
    transaction.token?.decimals ?? transaction.fromToken?.decimals
  const transactionFromSymbol =
    transaction.token?.symbol ?? transaction.fromToken?.symbol

  const transactionToAmount = transaction.amount ?? transaction.toAmount
  const transactionToDecimals =
    transaction.token?.decimals ?? transaction.toToken?.decimals
  const transactionToSymbol =
    transaction.token?.symbol ?? transaction.toToken?.symbol

  return (
    <ModalScreen className="!pt-10">
      <Container className="items-center flex-grow">
        <TransactionIcon sizeClassName="size-[72]" transaction={transaction} />
        <TransactionTypeText
          transaction={transaction}
          className="mt-3 text-2xl leading-7 tracking-tighter font-sans-bold text-slate-900"
        />
        <TransactionDate
          transaction={transaction}
          className="mt-1.5 font-sans text-sm leading-none text-center text-slate-500"
        />

        {["swap", "send", "receive"].includes(transaction.type) && (
          <View className="relative w-full gap-1 mt-6 overflow-hidden rounded-xl">
            <View className="flex-row justify-between p-4 bg-slate-100">
              <View className="flex-row gap-2.5 items-center">
                {isSendReceive ? (
                  <AvatarIcon height={32} width={32} />
                ) : (
                  <View className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full">
                    {transaction.fromToken && (
                      <TokenIcon
                        token={transaction.fromToken}
                        placeholder={
                          <Text className="mt-px text-sm leading-none font-sans-bold text-slate-500">
                            {transaction.fromToken?.name.charAt(0)}
                          </Text>
                        }
                      />
                    )}
                  </View>
                )}
                <View className="gap-1">
                  <Text className="font-sans text-xs leading-4 text-slate-500">
                    From
                  </Text>
                  <Text className="text-sm leading-none font-sans-medium text-slate-900">
                    {isSendReceive
                      ? midTruncate(transaction.sender)
                      : transaction.fromToken?.symbol}
                  </Text>
                </View>
              </View>
              {transactionFromAmount && transactionFromDecimals ? (
                <View className="gap-1">
                  <Text className="font-sans text-xs leading-4 text-right text-slate-500">
                    Amount
                  </Text>
                  <Text className="text-sm leading-none text-right font-sans-medium text-slate-900">
                    -
                    <TokenAmount
                      amount={transactionFromAmount}
                      decimals={transactionFromDecimals}
                    />{" "}
                    {transactionFromSymbol}
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="flex-row justify-between p-4 bg-slate-100">
              <View className="flex-row gap-2.5">
                {isSendReceive ? (
                  <AvatarIcon3 height={32} width={32} />
                ) : (
                  <View className="items-center justify-center flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full">
                    {transaction.toToken && (
                      <TokenIcon
                        token={transaction.toToken}
                        placeholder={
                          <Text className="mt-px text-sm leading-none font-sans-bold text-slate-500">
                            {transaction.toToken?.name.charAt(0)}
                          </Text>
                        }
                      />
                    )}
                  </View>
                )}
                <View className="gap-1">
                  <Text className="font-sans text-xs leading-4 text-slate-500">
                    To
                  </Text>
                  <Text className="text-sm leading-none font-sans-medium text-slate-900">
                    {isSendReceive
                      ? midTruncate(transaction.recipient)
                      : transaction.toToken?.symbol}
                  </Text>
                </View>
              </View>

              {transactionToAmount && transactionToDecimals ? (
                <View className="gap-1">
                  <Text className="font-sans text-xs leading-4 text-right text-slate-500">
                    Amount
                  </Text>
                  <Text className="text-sm leading-none text-right font-sans-medium text-slate-900">
                    <TokenAmount
                      amount={transactionToAmount}
                      decimals={transactionToDecimals}
                    />{" "}
                    {transactionToSymbol}
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="absolute items-center justify-center -translate-x-1/2 -translate-y-1/2 border-4 border-white rounded-full w-11 h-11 bg-slate-900 top-1/2 left-1/2">
              <ArrowDownIconSm height={20} width={20} color={COLORS.white} />
            </View>
          </View>
        )}

        <View className="w-full gap-4 px-5 mt-7">
          <View className="flex-row items-center justify-between gap-4">
            <Text className="font-sans text-sm leading-5 text-slate-900">
              Status
            </Text>
            <View className="flex-row items-center gap-1">
              <TransactionStatusIcon transaction={transaction} size={20} />
              <TransactionStatusText
                transaction={transaction}
                alwaysShowStatus
                className="font-sans text-sm leading-5 text-right text-slate-500"
              />
            </View>
          </View>

          {transaction.hash ? (
            <View className="flex-row items-center justify-between gap-4">
              <Text className="font-sans text-sm leading-5 text-slate-900">
                Transaction hash
              </Text>
              <Text className="font-sans text-sm leading-5 text-right text-slate-500">
                {midTruncate(transaction.hash)}
              </Text>
            </View>
          ) : null}

          {chainId ? (
            <View className="flex-row items-center justify-between gap-4">
              <Text className="font-sans text-sm leading-5 text-slate-900">
                Network
              </Text>
              <Text className="font-sans text-sm leading-5 text-right text-slate-500">
                {EIP155_CHAINS[chainId]?.name ?? "-"}
              </Text>
            </View>
          ) : null}

          {gasPrice ? (
            <View className="flex-row items-center justify-between gap-4">
              <Text className="font-sans text-sm leading-5 text-slate-900">
                Network fee
              </Text>
              <Text className="font-sans text-sm leading-5 text-right text-slate-500">
                {utils.formatUnits(gasPrice, transaction.token?.decimals)}
              </Text>
            </View>
          ) : null}
        </View>
      </Container>

      <Container className="flex-row gap-3 p-4 border-t border-slate-200">
        {explorerLink && (
          <ButtonNew
            onPress={() => Linking.openURL(explorerLink)}
            className="flex-1"
            type="outline"
          >
            View
            <ExternalLinkIcon
              height={24}
              width={24}
              color={COLORS.slate[900]}
            />
          </ButtonNew>
        )}
        {transaction.type === "send" && (
          <ButtonNew
            className="flex-1"
            onPress={() => {}}
            // TODO
            // onPress={() => {
            //   navigate("SendModal", {
            //     screen: "SendDetails",
            //     params: {
            //       token: transaction.token,
            //       toAddress: transaction.recipient,
            //     },
            //   })
            // }}
          >
            <ArrowRepeatIcon color={COLORS.slate[900]} height={24} width={24} />
            Send again
          </ButtonNew>
        )}
      </Container>
    </ModalScreen>
  )

  return (
    <ModalScreen>
      <View style={styles.details}>
        {transaction.type === "send" && (
          <>
            <TransactionRow
              title="Amount"
              value={<TransactionAmount transaction={transaction} />}
            >
              {getTransactionSymbol(transaction)}
            </TransactionRow>
            {transaction.recipient && (
              <TransactionRow
                title="Recipient"
                value={`${midTruncate(transaction.recipient)}`}
              />
            )}
          </>
        )}
        {transaction.type === "receive" && (
          <>
            <TransactionRow
              title="Amount"
              value={<TransactionAmount transaction={transaction} />}
            >
              {getTransactionSymbol(transaction)}
            </TransactionRow>
            {transaction.sender && (
              <TransactionRow
                title="Sender"
                value={`${midTruncate(transaction.sender)}`}
              />
            )}
          </>
        )}
        {transaction.type === "dapp" && (
          <>
            {(transaction.tx as WalletTransaction).from && (
              <>
                <TransactionRow
                  title="Contract address"
                  value={`${
                    transaction.parsedData?.nearReceiverId ??
                    ((transaction.tx as WalletTransaction).to
                      ? midTruncate((transaction.tx as WalletTransaction).to)
                      : "Deploy contract")
                  }`}
                />
                <TransactionRow
                  title="Nonce"
                  value={(transaction.tx as WalletTransaction).nonce}
                />
              </>
            )}
            <TransactionRow
              title="Chain"
              value={
                EIP155_CHAINS[
                  `eip155:${transaction.tx.chainId}` as TEIP155Chain
                ].name
              }
            />
          </>
        )}
      </View>
    </ModalScreen>
  )
}

export default Transaction
