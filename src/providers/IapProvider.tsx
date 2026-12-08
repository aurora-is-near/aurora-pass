import React, { useCallback, useEffect, useMemo, useState } from "react"
import {
  ErrorCode,
  finishTransaction,
  getReceiptDataIOS,
  Purchase,
  PurchaseError,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  RequestPurchaseProps,
  requestReceiptRefreshIOS,
} from "expo-iap"
import { useNavigation } from "@react-navigation/native"
import { useMutation, useQueryClient } from "react-query"
import { useNetInfo } from "@react-native-community/netinfo"
import { Platform } from "react-native"
import { IapProductDetails } from "../types/custom"
import { useUserProfile } from "../hooks/useUserProfile"
import { logger } from "../logger"
import { isError } from "../utils/errors"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"
import { useIapProducts } from "../hooks/useIapProducts"
import { useAlertModal } from "../hooks/useAlertModal"

interface IIapContext {
  iapProducts: IapProductDetails[]
  purchase: (sku: string) => void
  isProcessingPurchase: boolean
}

type IapProviderProps = {
  children: React.ReactNode
}

type IapAlertOptions = {
  onCancelPress?: () => void
  onRetryPress?: () => void
}

export const IapContext = React.createContext<IIapContext>({
  iapProducts: [],
  purchase: () => {},
  isProcessingPurchase: false,
})

/**
 * Get the receipt that our API validates for a purchase.
 *
 * On iOS this is the base64 encoded App Store receipt and on Android it is the
 * original purchase JSON returned by Google Play.
 */
const getTransactionReceipt = async (
  purchase: Purchase
): Promise<string | null> => {
  if (Platform.OS === "ios") {
    // The receipt may not have been written to disk yet immediately after a
    // first purchase, in which case we have to ask Apple for it.
    return (await getReceiptDataIOS()) || requestReceiptRefreshIOS()
  }

  if ("dataAndroid" in purchase && purchase.dataAndroid) {
    return purchase.dataAndroid
  }

  return purchase.purchaseToken ?? null
}

export const IapProvider: React.FC<IapProviderProps> = ({ children }) => {
  const { iapProducts } = useIapProducts()
  const { userProfile } = useUserProfile()
  const { showAlertModal } = useAlertModal()
  const { purchaseTransactionPack } = useAuroraPassApi()
  const queryClient = useQueryClient()
  const navigation = useNavigation()
  const { isConnected } = useNetInfo()
  const [isProcessingPurchase, setIsProcessingPurchase] = useState(false)

  const getRetryableAlert = useCallback(
    ({ onCancelPress, onRetryPress }: IapAlertOptions) =>
      (title: string, message: string) => {
        showAlertModal({
          title,
          message,
          buttons: [
            {
              text: "Cancel",
              style: "cancel",
              onPress: onCancelPress,
            },
            {
              text: "Retry",
              onPress: onRetryPress,
            },
          ],
        })
      },
    [showAlertModal]
  )

  const getPurchaseData = useCallback((sku: string): RequestPurchaseProps => {
    if (Platform.OS !== "android" && Platform.OS !== "ios") {
      throw new Error(`Platform not supported: ${Platform.OS}`)
    }

    return {
      type: "in-app",
      request: {
        apple: {
          sku,
          andDangerouslyFinishTransactionAutomatically: false,
        },
        google: {
          skus: [sku],
        },
      },
    }
  }, [])

  const handlePurchaseError = useCallback(
    (error: PurchaseError | Error) => {
      const errorCode = "code" in error ? error.code : undefined

      if (
        errorCode &&
        [ErrorCode.UserCancelled, ErrorCode.AlreadyOwned].includes(errorCode)
      ) {
        return
      }

      if (errorCode === ErrorCode.DeferredPayment) {
        showAlertModal({
          title: "Purchase deferred",
          message:
            "This purchase requires external approval before it can be completed.",
        })

        return
      }

      // Format the error message differently if there is a known cause
      // specified via the error code returned from the IAP library. If not
      // just log the error message directly.
      const errorMessage = errorCode
        ? `An error occurred processing an in-app payment: ${error.message} (error code ${errorCode})`
        : error.message

      logger.error(errorMessage)

      showAlertModal({
        title: "Purchase unsuccessful",
        message: "An error occurred while processing your in-app payment.",
      })
    },
    [showAlertModal]
  )

  const purchase = useCallback(
    async (sku: string) => {
      if (isProcessingPurchase) {
        return
      }

      if (!userProfile?.id) {
        throw new Error("Cannot make a purchase with no user")
      }

      setIsProcessingPurchase(true)

      try {
        await requestPurchase(getPurchaseData(sku))
      } catch (error) {
        setIsProcessingPurchase(false)

        if (isError(error)) {
          handlePurchaseError(error)

          return
        }

        logger.error(error)
        showAlertModal({
          title: "Purchase unsuccessful",
          message: "An error was encountered while making your purchase.",
        })
      }

      setIsProcessingPurchase(false)
    },
    [
      getPurchaseData,
      handlePurchaseError,
      showAlertModal,
      userProfile?.id,
      isProcessingPurchase,
    ]
  )

  const { mutate: updatePrepaidTransactions } = useMutation(
    async (data: { product: IapProductDetails; purchase: Purchase }) => {
      const transactionReceipt = await getTransactionReceipt(data.purchase)

      if (!transactionReceipt) {
        throw new Error(
          `No receipt found for purchase of ${data.purchase.productId}`
        )
      }

      return purchaseTransactionPack(data.product, transactionReceipt)
    }
  )

  const processPurchase = useCallback<(purchase: Purchase) => void>(
    (purchase) => {
      const showRetryProcessPurchaseAlert = getRetryableAlert({
        onCancelPress: () => {
          setIsProcessingPurchase(false)
          navigation.goBack()
        },
        onRetryPress: () => {
          void processPurchase(purchase)
        },
      })

      const product = iapProducts?.find(({ sku }) => sku === purchase.productId)

      if (!product) {
        logger.error(
          `Error processing purchase, no product found with ID ${purchase.productId}`
        )

        showAlertModal({
          title: "Processing failed",
          message: "An error occurred while processing your purchase.",
        })

        return
      }

      updatePrepaidTransactions(
        {
          product,
          purchase,
        },
        {
          onSuccess: async () => {
            await finishTransaction({ purchase, isConsumable: true })
            queryClient.invalidateQueries(["remaining-transactions"])
            navigation.goBack()
          },
          onError: async (error) => {
            logger.error(error)

            if (!isConnected) {
              showRetryProcessPurchaseAlert(
                "Purchase failed",
                "It looks like you are offline, check your internet connection and try again."
              )

              return
            }

            showRetryProcessPurchaseAlert(
              "Purchase failed",
              "An error occurred while finalising your purchase."
            )
          },
        }
      )
    },
    [
      getRetryableAlert,
      iapProducts,
      updatePrepaidTransactions,
      navigation,
      showAlertModal,
      queryClient,
      isConnected,
    ]
  )

  const handlePurchase = useCallback(
    (purchase: Purchase) => {
      const acknowledged =
        "isAcknowledgedAndroid" in purchase && !!purchase.isAcknowledgedAndroid

      // Pending purchases (e.g. those awaiting external approval) will be
      // delivered again once they have actually been paid for.
      if (purchase.purchaseState !== "purchased" || acknowledged) {
        return
      }

      processPurchase(purchase)
    },
    [processPurchase]
  )

  useEffect(() => {
    const purchaseUpdatedSubscription = purchaseUpdatedListener(handlePurchase)
    const purchaseErrorSubscription = purchaseErrorListener(handlePurchaseError)

    return () => {
      purchaseUpdatedSubscription.remove()
      purchaseErrorSubscription.remove()
    }
  }, [handlePurchase, handlePurchaseError])

  const value = useMemo(
    (): IIapContext => ({
      iapProducts,
      purchase,
      isProcessingPurchase,
    }),
    [iapProducts, isProcessingPurchase, purchase]
  )

  return <IapContext.Provider value={value}>{children}</IapContext.Provider>
}
