import { useCallback } from "react"
import { Purchase } from "react-native-iap"
import { Platform } from "react-native"
import { supabase } from "../supabase"
import {
  IapProductDetails,
  RemainingTransactionsResponse,
} from "../types/custom"
import { useAlertModal } from "../providers/AlertModalProvider"

export const useAuroraPassApi = () => {
  const { showAlertModal } = useAlertModal()

  const purchaseTransactionPack = useCallback(
    async (
      productDetails: IapProductDetails,
      transactionReceipt: Purchase["transactionReceipt"]
    ) => {
      const { data, error } = await supabase.functions.invoke("purchase", {
        body: {
          numberOfTransactions: productDetails.numberOfTransactions,
          transactionReceipt,
          platform: Platform.OS,
          productId: productDetails.sku,
        },
      })

      if (error) {
        showAlertModal(
          "Uh oh",
          "Sorry, something went wrong while completing your purchase, please try again.",
          [
            {
              text: "Try again",
              style: "default",
              onPress: () => {
                void purchaseTransactionPack(productDetails, transactionReceipt)
              },
            },
            {
              text: "Cancel",
              style: "cancel",
            },
          ]
        )

        return
      }

      return data
    },
    [showAlertModal]
  )

  const initialiseUser = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke("initialise-user")

    if (error) {
      throw new Error(error.message)
    }

    return data
  }, [])

  const getRemainingTransactions =
    useCallback(async (): Promise<RemainingTransactionsResponse> => {
      const { data, error } = await supabase.functions.invoke(
        "get-remaining-transactions"
      )

      if (error) {
        throw new Error(error.message)
      }

      return data
    }, [])

  return { purchaseTransactionPack, initialiseUser, getRemainingTransactions }
}
