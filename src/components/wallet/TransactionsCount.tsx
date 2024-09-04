import { Pressable, Text, View } from "react-native"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import { LinearGradient } from "expo-linear-gradient"
import { cssInterop } from "nativewind"
import { useCallback } from "react"
import { format } from "date-fns"
import { COLORS } from "../../constants/theme"
import { useIap } from "../../providers/IapProvider"
import ChevronRightIconSm from "../../icons/ChevronRightIconSm"
import { useRemainingTransactions } from "../../hooks/useRemainingTransactions"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../../utils/constants"
import { useBottomSheet } from "../../providers/BottomSheetProvider"
import Button from "../Button"

cssInterop(LinearGradient, {
  className: {
    target: "style",
  },
})

function timeUntil(dateString: string | Date) {
  if (Number.isNaN(new Date(dateString).getTime())) {
    return null
  }

  const eventDate = new Date(dateString).getTime()
  const currentDate = new Date().getTime()

  const difference = eventDate - currentDate

  const days = Math.floor(difference / (1000 * 60 * 60 * 24))
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((difference / (1000 * 60)) % 60)

  if (days > 0) {
    return `Renews in ${days} day${days > 1 ? "s" : ""}`
  } else if (hours > 0) {
    return `Renews in ${hours} hour${hours > 1 ? "s" : ""}`
  } else if (minutes > 0) {
    return `Renews in ${minutes} minute${minutes > 1 ? "s" : ""}`
  } else {
    return `Renewing soon`
  }
}

const TransactionsCount = () => {
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()
  const { iapProducts, purchase, isProcessingPurchase } = useIap()
  const { freeTransactions, nextResetDate } = useRemainingTransactions()

  const productsAvailable = !!iapProducts.length

  const percentage =
    ((freeTransactions ?? 0) /
      (NUMBER_OF_FREE_TRANSACTIONS ?? freeTransactions)) *
    100

  const product = iapProducts?.[0]

  const openBuyMore = useCallback(() => {
    showBottomSheet({
      content: (
        <>
          <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Get more transactions
          </Text>
          <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-72">
            Get a value pack as a backup to ensure a smooth and uninterrupted
            experience. The value pack transactions do not expire.
          </Text>
          {product && (
            <View className="flex-row items-center justify-between w-full p-4 mt-5 rounded-xl bg-slate-100">
              <Text className="text-base leading-none font-sans-medium text-slate-900">
                {product.name}
              </Text>
              <Text className="text-base leading-none font-sans-medium text-slate-900">
                {product.localizedPrice}
              </Text>
            </View>
          )}
        </>
      ),
      buttons: [
        ...(product
          ? [
              <Button
                onPress={() => purchase(product.sku)}
                loading={isProcessingPurchase}
              >
                Buy value pack
              </Button>,
            ]
          : []),
      ],
    })
  }, [showBottomSheet, isProcessingPurchase, product, purchase])

  const openExplainer = useCallback(() => {
    showBottomSheet({
      content: (
        <>
          <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Transactions
          </Text>
          <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-72">
            Each blockchain operation cost one transaction credit. Aurora Pass
            provides {NUMBER_OF_FREE_TRANSACTIONS} free transactions per month
            {productsAvailable
              ? ", with the option to purchase additional transaction packs that do not expire."
              : "."}
          </Text>
          {nextResetDate && (
            <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-72">
              Your {NUMBER_OF_FREE_TRANSACTIONS} free transactions will renew on{" "}
              {format(nextResetDate, "dd/MM/yyyy")}
            </Text>
          )}
        </>
      ),
      buttons: [
        <Button type="secondary" onPress={hideBottomSheet}>
          Close
        </Button>,
        ...(productsAvailable
          ? [<Button onPress={openBuyMore}>Buy extra transactions</Button>]
          : []),
      ],
    })
  }, [
    showBottomSheet,
    hideBottomSheet,
    productsAvailable,
    openBuyMore,
    nextResetDate,
  ])

  return (
    <View
      className="px-4 pt-1.5 bg-white rounded-xl shadow-light"
      style={{
        elevation: 10,
      }}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          onPress={openExplainer}
          className="flex-row gap-x-0.5 py-2.5 pr-2.5"
        >
          <Text className="text-sm leading-none text-slate-500 font-sans-medium">
            Free transactions
          </Text>
          <ChevronRightIconSm
            height={14}
            width={14}
            color={COLORS.slate[500]}
          />
        </Pressable>
        <Text className="text-xs leading-none font-sans-medium text-slate-400">
          {nextResetDate && timeUntil(nextResetDate)}
        </Text>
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
          tintColor={COLORS.green[400]}
          backgroundColor={COLORS.slate[200]}
          arcSweepAngle={156}
          rotation={282}
          lineCap="round"
        />
        <LinearGradient
          className="absolute bottom-0 w-full h-14"
          colors={[COLORS.transparentWhite(0), COLORS.transparentWhite(800)]}
          start={{
            x: 0,
            y: 0,
          }}
          end={{
            x: 0,
            y: 1,
          }}
        />
        {freeTransactions !== null && (
          <View className="absolute items-center bottom-4">
            <Text className="text-2xl leading-7 tracking-tighter text-center font-sans-bold text-slate-900">
              {freeTransactions}
              <Text className="text-slate-300">/</Text>
              <Text className="text-slate-400">
                {NUMBER_OF_FREE_TRANSACTIONS}
              </Text>
            </Text>
            <Text className="font-sans text-xs text-center text-slate-500">
              available transactions
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}

export default TransactionsCount
