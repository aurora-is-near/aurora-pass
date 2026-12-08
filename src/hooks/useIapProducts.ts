import { useCallback, useEffect, useState } from "react"
import { Platform } from "react-native"
import * as Device from "expo-device"
import { endConnection, fetchProducts, initConnection, Product } from "expo-iap"
import { useNetInfo } from "@react-native-community/netinfo"
import { toError } from "../utils/errors"
import { logger } from "../logger"
import { IapProductDetails, IapProductSku } from "../types/custom"
import { isAndroidSimulator } from "../utils/isAndroidSimulator"

const FETCH_PRODUCTS_RETRY_COUNT = 2
const CONNECT_TIMEOUT = __DEV__ && !Device.isDevice ? 1000 : 5000

const PLATFORM_PRODUCT_DETAILS: Partial<
  Record<
    typeof Platform.OS,
    {
      sku: IapProductSku
      name: string
      label: string
      numberOfTransactions: number
    }[]
  >
> = {
  ios: [
    {
      sku: "transactions_500",
      name: "500 Transactions",
      label: "Value Pack",
      numberOfTransactions: 500,
    },
  ],
  android: [
    {
      sku: "transactions_500",
      name: "500 Transactions",
      label: "Value Pack",
      numberOfTransactions: 500,
    },
  ],
}

const PRODUCT_DETAILS = Platform.select({
  ...PLATFORM_PRODUCT_DETAILS,
  default: [],
})

const SKUS = PRODUCT_DETAILS.map(({ sku }) => sku)

export const useIapProducts = () => {
  const [iapProducts, setIapProducts] = useState<IapProductDetails[]>([])
  const { isConnected } = useNetInfo()

  /**
   * Retrieves the product details from the stores.
   */
  const fetchProductDetails = useCallback(
    async ({
      retryCount = 0,
    }: {
      retryCount?: number
    } = {}): Promise<IapProductDetails[]> => {
      let products: Product[] | null | undefined
      let errorMessage

      try {
        products = (await fetchProducts({
          skus: SKUS,
          type: "in-app",
        })) as Product[] | null
      } catch (error) {
        errorMessage = toError(error).message
      }

      const returnedProductIds = products?.map((product) => product.id)
      const allProductsReturned = !!(SKUS ?? []).every((productId) =>
        returnedProductIds?.includes(productId)
      )

      if (errorMessage || !allProductsReturned) {
        if (retryCount < FETCH_PRODUCTS_RETRY_COUNT) {
          return fetchProductDetails({ retryCount: retryCount + 1 })
        }

        if (errorMessage) {
          logger.error(errorMessage)

          return []
        }
      }

      // Combine our base product details with the prices returned from the stores.
      return PRODUCT_DETAILS.map((productDetails) => {
        const product = products?.find(({ id }) => id === productDetails.sku)

        if (!product) {
          logger.error(`No product was returned for SKU: ${productDetails.sku}`)

          return null
        }

        return {
          ...productDetails,
          price: String(product.price ?? ""),
          localizedPrice: product.displayPrice,
        }
      }).filter((item): item is IapProductDetails => !!item)
    },
    []
  )

  const connectToAppStore = useCallback(
    async () =>
      new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          reject(
            new Error(
              "Timed out while attempting to connect to the store, " +
                "subscriptions will be unavailable."
            )
          )
        }, CONNECT_TIMEOUT)

        void initConnection()
          .then(() => {
            resolve()
            clearTimeout(timer)
          })
          .catch(() => {
            // Already connected to App Store, ignore.
            resolve()
          })
      }),
    []
  )

  useEffect(() => {
    if (!isConnected || !SKUS.length) {
      return
    }

    // This will always fail on an Android simulator as if the Play Store
    // isn't installed then the call will time out, and the Play Store is
    // never installed on a simulator.
    if (isAndroidSimulator()) {
      logger.debug("Billing services are unavailable on an Android simulator")

      return
    }

    void (async () => {
      await connectToAppStore()

      try {
        setIapProducts(await fetchProductDetails())
      } catch (err) {
        logger.error(err)
      }
    })()

    return () => {
      void endConnection()
    }
  }, [connectToAppStore, fetchProductDetails, isConnected])

  return { iapProducts }
}
