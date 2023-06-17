import { useCallback } from "react"
import { supabase } from "../supabase"
import { IapProductSku } from "../types/custom"

export const useAuroraPassApi = () => {
  const purchaseTransactionPack = useCallback(async (productSku: IapProductSku) => {
    const { data, error } = await supabase.functions.invoke('purchase', {
      body: { sku: productSku },
    })

    console.log(data, error)
  }, [])

  return { purchaseTransactionPack }
}
