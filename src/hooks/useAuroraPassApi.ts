import { useCallback } from "react"
import { supabase } from "../supabase"
import { IapProductDetails, IapProductSku } from "../types/custom"
import { useAlertModal } from "../providers/AlertModalProvider"

export const useAuroraPassApi = () => {
  const { showAlertModal } = useAlertModal()

  const purchaseTransactionPack = useCallback(async (
    productDetails: IapProductDetails
  ) => {
    const { data, error } = await supabase.functions.invoke('purchase', {
      body: { numberOfTransactions: productDetails.numberOfTransactions },
    })

    if (error) {
      showAlertModal(
        'Uh oh',
        'Sorry, something went wrong while completing your purchase, please try again.',
        [
          {
            text: "Try again",
            style: "default",
            onPress: () => {
              void purchaseTransactionPack(productDetails)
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
  }, [])

  const initialiseUser = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke('initialise-user')

    if (error) {
      throw new Error(error.message);
    }

    return data
  }, [])

  const getRemainingTransactions = useCallback(async (): Promise<{
    freeTransactions: number;
    prepaidTransactions: number;
  }> => {
    const { data, error } = await supabase.functions.invoke('get-remaining-transactions')

    if (error) {
      throw new Error(error.message);
    }

    return data
  }, [])

  return { purchaseTransactionPack, initialiseUser, getRemainingTransactions }
}
