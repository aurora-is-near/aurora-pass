import { Pressable, Text, View } from "react-native"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import { LinearGradient } from "expo-linear-gradient"
import { cssInterop } from "nativewind"
import { useCallback } from "react"
import { formatDistance, isPast } from "date-fns"
import useTheme from "../../hooks/useTheme"
import { useIap } from "../../providers/IapProvider"
import ChevronRightIconSm from "../../icons/ChevronRightIconSm"
import { useRemainingTransactions } from "../../hooks/useRemainingTransactions"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../../utils/constants"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../../providers/BottomSheetProvider"
import Button from "../Button"
import ClockIconOutline from "../../icons/ClockIconOutline"
import ExclamationCircleIconSm from "../../icons/ExclamationCircleIconSm"

cssInterop(LinearGradient, {
  className: {
    target: "style",
  },
})

function timeUntil(date: Date | null) {
  if (!date) {
    return null
  }

  if (Number.isNaN(new Date(date).getTime())) {
    return null
  }

  if (isPast(new Date(date))) {
    return "Refreshes soon"
  }

  const distance = formatDistance(new Date(), new Date(date))

  return `Refreshes in ${distance}`
}

const TransactionsCount = () => {
  const { colors } = useTheme()
  const { showBottomSheet } = useBottomSheet()
  const { iapProducts, purchase, isProcessingPurchase } = useIap()
  const { freeTransactions, prepaidTransactions, nextResetDate, isLoading } =
    useRemainingTransactions()

  const totalTransactions = (freeTransactions ?? 0) + (prepaidTransactions ?? 0)

  // Start counting down with the percentage once we're into the free transactions.
  // Otherwise there is no total us such. People can buy unlimited transactions
  // so to say we have 540 of n transactions does not make sense
  // (i.e. what would the n be).
  const percentage = Math.min(
    (totalTransactions / NUMBER_OF_FREE_TRANSACTIONS) * 100,
    100
  )

  const product = iapProducts?.[0]

  const openBuyMore = useCallback(() => {
    const items: {
      title: string
      time: string | null
      numberRemaining: number
      total: number | null
    }[] = [
      {
        title: "Free monthly transactions",
        time: timeUntil(nextResetDate),
        numberRemaining: freeTransactions ?? 0,
        total: NUMBER_OF_FREE_TRANSACTIONS,
      },
    ]

    if (prepaidTransactions) {
      items.push({
        title: "Purchased transactions",
        time: "Valid forever",
        numberRemaining: prepaidTransactions ?? 0,
        total: null,
      })
    }

    showBottomSheet({
      content: (
        <>
          <View className="mb-4">
            <BottomSheetHeading>Your transactions</BottomSheetHeading>
            {totalTransactions === 0 && (
              <BottomSheetText className="mt-2">
                Refill your transactions to ensure a smooth and uninterrupted
                service.
              </BottomSheetText>
            )}
          </View>
          {items.map((item) => (
            <View
              key={item.title}
              className="p-4 justify-between flex-row w-full text-sm border-t border-slate-200"
            >
              <View>
                <Text className="text-slate-900 font-medium">{item.title}</Text>
                <View className="flex-row items-end">
                  <ClockIconOutline color={colors.slate[500]} size={16} />
                  <Text className="text-slate-500 mt-1 ml-1">{item.time}</Text>
                </View>
              </View>
              <View>
                <Text className="text-slate-900 font-medium">
                  {item.numberRemaining}
                  <Text className="text-slate-600">
                    {item.total === null ? "" : ` / ${item.total}`}
                  </Text>
                </Text>
              </View>
            </View>
          ))}
          <View className="flex-row items-center justify-between w-full p-4 rounded-xl bg-slate-100">
            <Text className="text-base leading-none font-sans-medium text-slate-900">
              Total available
            </Text>
            <Text className="text-base leading-none font-sans-medium text-slate-900">
              {totalTransactions}
            </Text>
          </View>
        </>
      ),
      buttons: product
        ? [
            <Button
              onPress={() => purchase(product.sku)}
              loading={isProcessingPurchase}
            >
              Buy transactions pack
            </Button>,
          ]
        : [],
    })
  }, [
    nextResetDate,
    freeTransactions,
    prepaidTransactions,
    showBottomSheet,
    totalTransactions,
    product,
    isProcessingPurchase,
    colors.slate,
    purchase,
  ])

  return (
    <View
      className="pt-1.5 bg-white rounded-xl shadow-light overflow-hidden"
      style={{
        elevation: 10,
      }}
    >
      <View className="flex-row items-center justify-between px-4">
        <Pressable
          onPress={openBuyMore}
          className="flex-row gap-x-0.5 py-2.5 pr-2.5"
        >
          <Text className="text-sm leading-none text-slate-500 font-sans-medium">
            Transactions
          </Text>
          <ChevronRightIconSm size={14} color={colors.slate[500]} />
        </Pressable>
      </View>
      <View className="relative h-[100] items-center overflow-hidden">
        <AnimatedCircularProgress
          style={{
            position: "absolute",
          }}
          size={258}
          width={23}
          backgroundWidth={23}
          fill={percentage}
          tintColor={colors.green[400]}
          backgroundColor={colors.slate[200]}
          arcSweepAngle={156}
          rotation={282}
          lineCap="round"
        />
        <LinearGradient
          className="absolute bottom-0 w-full h-14"
          colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.8)"]}
          start={{
            x: 0,
            y: 0,
          }}
          end={{
            x: 0,
            y: 1,
          }}
        />
        {!isLoading && (
          <View className="absolute items-center bottom-4">
            <Text className="text-2xl leading-7 tracking-tighter text-center font-sans-bold text-slate-900">
              {totalTransactions}
            </Text>
            <Text className="font-sans text-xs text-center text-slate-500">
              available
            </Text>
          </View>
        )}
      </View>
      {freeTransactions === 0 && prepaidTransactions === 0 && (
        <View className="bg-orange-100 w-full p-2 items-center justify-center flex-row">
          <ExclamationCircleIconSm color={colors.orange[500]} size={16} />
          <Text className="text-sm text-center text-orange-900 font-medium ml-1.5">
            Top up now
          </Text>
        </View>
      )}
    </View>
  )
}

export default TransactionsCount
