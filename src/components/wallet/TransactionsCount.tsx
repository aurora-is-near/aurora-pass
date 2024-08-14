import { Pressable, Text, View } from "react-native"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import { LinearGradient } from "expo-linear-gradient"
import { cssInterop } from "nativewind"
import { COLORS } from "../../constants/theme"
import { useIap } from "../../providers/IapProvider"
import { navigate } from "../../utils/RootNavigation"
import ChevronRightIconSm from "../../icons/ChevronRightIconSm"
import { useRemainingTransactions } from "../../hooks/useRemainingTransactions"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../../utils/constants"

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
  const { iapProducts } = useIap()
  const {
    freeTransactions,
    prepaidTransactions,
    nextResetDate,
    isLoading: isLoadingTransactions,
  } = useRemainingTransactions()

  const hasNoFreeTransactions = !freeTransactions && !isLoadingTransactions
  const percentage =
    ((freeTransactions ?? 0) /
      (NUMBER_OF_FREE_TRANSACTIONS ?? freeTransactions)) *
    100

  return (
    <View className="px-4 pt-1.5 bg-white rounded-xl shadow-light">
      <View className="flex-row items-center justify-between">
        <Pressable
          onPress={() => navigate("TransactionsExplainer")}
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

  // return (
  //   <View
  //     style={{
  //       padding: SIZES.lg,
  //       borderTopColor: COLORS.gray[300],
  //       borderTopWidth: 1,
  //       flexDirection: "row",
  //       alignItems: "center",
  //     }}
  //   >
  //     <View
  //       style={{
  //         flexDirection: "row",
  //         alignItems: "center",
  //         flex: 1,
  //       }}
  //     >
  //       <AnimatedCircularProgress
  //         size={30}
  //         width={3}
  //         rotation={0}
  //         fill={isLoading ? 0 : percentage}
  //         tintColor={COLORS.auroraDark}
  //         backgroundColor={progressBackgroundColor ?? COLORS.gray[300]}
  //       >
  //         {() => <>{ProgressIcon}</>}
  //       </AnimatedCircularProgress>
  //       <Pressable
  //         style={{
  //           paddingHorizontal: SIZES.sm,
  //         }}
  //         onPress={() => navigate("TransactionsExplainer")}
  //       >
  //         <View
  //           style={{
  //             flexDirection: "row",
  //             alignItems: "center",
  //           }}
  //         >
  //           <Text style={[FONTS.md, { fontWeight: FONTWEIGHTS.normal }]}>
  //             {title}
  //           </Text>
  //           {showInfoIcon && (
  //             <InfoIconSmall
  //               color={COLORS.gray[400]}
  //               style={{
  //                 marginLeft: 6,
  //                 height: 18,
  //                 width: 18,
  //               }}
  //             />
  //           )}
  //         </View>
  //         <Text
  //           style={{
  //             ...FONTS.sm,
  //             color: COLORS.gray[900],
  //             lineHeight: FONTS.sm.fontSize,
  //           }}
  //         >
  //           {remainingTransactions}
  //           {totalTransactions ? `/${totalTransactions} ` : " "}
  //           remaining
  //         </Text>
  //       </Pressable>
  //     </View>
  //     {!!iapProducts.length && showGetMore && (
  //       <Pressable
  //         onPress={() => {
  //           navigate("IapProducts")
  //         }}
  //         style={{
  //           backgroundColor: isEmpty ? COLORS.auroraDark : COLORS.gray[300],
  //           borderRadius: SIZES.sm,
  //           paddingHorizontal: 15,
  //           paddingVertical: 7,
  //           flexDirection: "row",
  //           alignItems: "center",
  //           justifyContent: "center",
  //         }}
  //       >
  //         <Text
  //           style={{
  //             ...FONTS.sm,
  //             fontWeight: FONTWEIGHTS.normal,
  //             color: isEmpty ? COLORS.white : COLORS.black,
  //           }}
  //         >
  //           Get more
  //         </Text>
  //       </Pressable>
  //     )}
  //   </View>
  // )
}

export default TransactionsCount
