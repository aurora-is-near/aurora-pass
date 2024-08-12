import { useCallback } from "react"
import { Purchase } from "react-native-iap"
import { Platform } from "react-native"
import * as Device from "expo-device"
import Constants from "expo-constants"
import { createClient } from "@supabase/supabase-js"
import { supabase } from "../supabase"
import {
  IapProductDetails,
  RemainingTransactionsResponse,
} from "../types/custom"
import { useAlertModal } from "../providers/AlertModalProvider"
import { env } from "../env"

export const localSupabase = createClient(
  "http://localhost:54321",
  env.SUPABASE_ANON_KEY,
  {
    auth: {
      detectSessionInUrl: false,
      storageKey: "aurorapass",
      // storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)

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
        showAlertModal({
          title: "Uh oh",
          message:
            "Sorry, something went wrong while completing your purchase, please try again.",
          buttons: [
            {
              text: "Try again",
              onPress: () => {
                void purchaseTransactionPack(productDetails, transactionReceipt)
              },
            },
            {
              text: "Cancel",
              style: "cancel",
            },
          ],
        })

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

  const submitSupportRequest = useCallback(
    async (body: { subject: string; body: string }) => {
      const { data, error } = await supabase.functions.invoke(
        "submit-support-request",
        {
          body: {
            subject: body.subject,
            body: body.body,
            appVersion: Constants.expoConfig?.version,
            device: {
              osVersion: Device.osVersion,
              osName: Device.osName,
              modelName: Device.modelName,
            },
          },
        }
      )

      if (error) {
        throw new Error(error.message)
      }

      return data
    },
    []
  )

  const getApps = async () => {
    const { data, error } = await localSupabase.functions.invoke("get-apps")

    if (error) {
      throw new Error(error.message)
    }

    return data
  }

  return {
    purchaseTransactionPack,
    initialiseUser,
    getRemainingTransactions,
    submitSupportRequest,
    getApps,
  }
}
