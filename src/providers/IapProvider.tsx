import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import {
  ErrorCode,
  finishTransaction,
  ProductPurchase,
  Purchase,
  PurchaseError,
  purchaseErrorListener,
  purchaseUpdatedListener,
  RequestPurchase,
  requestPurchase,
  Sku,
} from "react-native-iap"
import { useNavigation } from "@react-navigation/native"
import { useMutation, useQueryClient } from "react-query"
import { useNetInfo } from "@react-native-community/netinfo"
import { Platform } from "react-native"
import { IapProductDetails } from "../types/custom"
import { useUserProfile } from "../hooks/useUserProfile"
import { logger } from "../logger"
import { useAlertModal } from "./AlertModalProvider"
import { isError } from "../utils/errors"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"
import { useIapProducts } from "../hooks/useIapProducts"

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

const getErrorNameFromCode = (errorCode?: ErrorCode) =>
  errorCode ? ErrorCode[errorCode] : "Unknown Error"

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

  const getPurchaseData = useCallback(
    (sku: Sku): RequestPurchase => {
      if (Platform.OS === "android") {
        return { skus: [sku] }
      }

      if (Platform.OS === "ios") {
        return {
          sku,
          andDangerouslyFinishTransactionAutomaticallyIOS: false,
          obfuscatedAccountIdAndroid: String(userProfile?.id),
          obfuscatedProfileIdAndroid: "",
        }
      }

      throw new Error(`Platform not supported: ${Platform.OS}`)
    },
    [userProfile]
  )

  const handlePurchaseError = useCallback(
    (error: PurchaseError | Error) => {
      const errorCode = "code" in error ? error.code : undefined

      if (
        errorCode &&
        [ErrorCode.E_USER_CANCELLED, ErrorCode.E_ALREADY_OWNED].includes(
          errorCode
        )
      ) {
        return
      }

      if (errorCode === ErrorCode.E_DEFERRED_PAYMENT) {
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
        ? `An error occurred processing an in-app payment: ${getErrorNameFromCode(
            errorCode
          )} (error code ${errorCode})`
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
    (data: { product: IapProductDetails; purchase: Purchase }) =>
      purchaseTransactionPack(data.product, data.purchase.transactionReceipt)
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
    (purchase: ProductPurchase) => {
      const acknowledged = !!purchase.isAcknowledgedAndroid

      if (
        !purchase.transactionReceipt ||
        !purchase.transactionId ||
        acknowledged
      ) {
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

export const useIap = () => {
  const context = useContext(IapContext)

  if (!context) {
    throw new Error("useIap must be used within IapContext")
  }

  return context
}
