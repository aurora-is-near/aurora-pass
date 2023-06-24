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
  requestPurchase,
} from "react-native-iap"
import { useNavigation } from "@react-navigation/native"
import { useMutation, useQueryClient } from "react-query"
import Toast from "react-native-toast-message"
import { useNetInfo } from "@react-native-community/netinfo"
import { IapProductDetails } from "../types/custom"
import { useUserProfile } from "../hooks/useUserProfile"
import { logger } from "../logger"
import { useAlertModal } from "./AlertModalProvider"
import { isError } from "../utils/errors"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"

interface IIapContext {
  iapProducts: IapProductDetails[]
  purchase: (sku: string) => void
  isProcessingPurchase: boolean
}

type IapProviderProps = {
  children: React.ReactNode
  iapProducts: IapProductDetails[]
  enabled: boolean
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

export const IapProvider: React.FC<IapProviderProps> = ({
  children,
  iapProducts,
  enabled,
}) => {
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
        showAlertModal(title, message, [
          {
            text: "Cancel",
            style: "cancel",
            onPress: onCancelPress,
          },
          {
            text: "Retry",
            onPress: onRetryPress,
          },
        ])
      },
    [showAlertModal]
  )

  const handlePurchaseError = useCallback(
    (error: PurchaseError | Error) => {
      const errorCode = "code" in error ? error.code : undefined

      if (errorCode === ErrorCode.E_USER_CANCELLED) {
        return
      }

      if (errorCode === ErrorCode.E_DEFERRED_PAYMENT) {
        showAlertModal(
          "Purchase deferred",
          "This purchase requires external approval before it can be completed."
        )

        return
      }

      const errorName = getErrorNameFromCode(errorCode)

      logger.error(
        `An error occurred processing an in-app payment: ${errorName} (error code ${errorCode})`
      )

      showAlertModal(
        "Purchase unsuccessful",
        "An error occurred while processing your in-app payment."
      )
    },
    [showAlertModal]
  )

  const purchase = useCallback(
    async (sku: string) => {
      if (!userProfile?.id) {
        throw new Error("Cannot make a purchase with no user")
      }

      setIsProcessingPurchase(true)

      try {
        await requestPurchase({
          sku,
          andDangerouslyFinishTransactionAutomaticallyIOS: false,
          obfuscatedAccountIdAndroid: String(userProfile.id),
          obfuscatedProfileIdAndroid: "",
        })
      } catch (error) {
        setIsProcessingPurchase(false)

        if (isError(error)) {
          handlePurchaseError(error)

          return
        }

        logger.error(error)
        showAlertModal(
          "Purchase unsuccessful",
          "An error was encountered while making your purchase."
        )
      }

      setIsProcessingPurchase(false)
    },
    [handlePurchaseError, showAlertModal, userProfile]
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

        showAlertModal(
          "Processing failed",
          "An error occurred while processing your purchase."
        )

        return
      }

      if (!userProfile?.id) {
        logger.error("Error adding entitlement, userId undefined")

        return
      }

      updatePrepaidTransactions(
        {
          product,
          purchase,
        },
        {
          onSettled: async () => {
            await finishTransaction({ purchase, isConsumable: true })
          },
          onSuccess: async () => {
            queryClient.invalidateQueries(["remaining-transactions"])
            navigation.goBack()
            showAlertModal("You're all set", "You purchase was successful")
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
      userProfile?.id,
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
    if (!enabled) {
      return
    }

    const purchaseUpdatedSubscription = purchaseUpdatedListener(handlePurchase)
    const purchaseErrorSubscription = purchaseErrorListener(handlePurchaseError)

    return () => {
      purchaseUpdatedSubscription.remove()
      purchaseErrorSubscription.remove()
    }
  }, [enabled, handlePurchase, handlePurchaseError])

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
