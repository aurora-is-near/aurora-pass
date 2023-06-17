import { useCallback } from "react"
import { supabase } from "../supabase"
import { IapProductSku } from "../types/custom"
import { useAlertModal } from "../providers/AlertModalProvider"

export const useAuroraPassApi = () => {
  const { showAlertModal } = useAlertModal()

  const purchaseTransactionPack = useCallback(async (productSku: IapProductSku) => {
    const { data, error } = await supabase.functions.invoke('purchase', {
      body: { sku: productSku },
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
              void purchaseTransactionPack(productSku)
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

  return { purchaseTransactionPack }
}
