import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  Product,
  initConnection,
  getProducts,
} from 'react-native-iap';
import { toError } from '../utils/errors';
import { useNetInfo } from '@react-native-community/netinfo';
import { logger } from '../logger';
import { IapProductDetails, IapProductSku } from '../types/custom';

const FETCH_PRODUCTS_RETRY_COUNT = 2;
const CONNECT_TIMEOUT = __DEV__ ? 1000 : 5000;

const PLATFORM_PRODUCT_DETAILS: Partial<Record<typeof Platform.OS, {
  sku: IapProductSku
  name: string
  label: string
  numberOfTransactions: number
}[]>> = {
  ios: [
    {
      sku: 'transactions_500',
      name: '500 Transactions',
      label: 'Value Pack',
      numberOfTransactions: 500,
    },
  ],
  android: [
    {
      sku: 'transactions_500',
      name: '500 Transactions',
      label: 'Value Pack',
      numberOfTransactions: 500,
    },
  ],
};

const PRODUCT_DETAILS = Platform.select({
  ...PLATFORM_PRODUCT_DETAILS,
  default: [],
});

export const useIapProducts = () => {
  const [iapProducts, setIapProducts] = useState<IapProductDetails[]>([]);
  const { isConnected } = useNetInfo();
  const skus = PRODUCT_DETAILS.map(({ sku }) => sku);

  /**
   * Retrieves the product details from the stores.
   */
  const fetchProducts = useCallback(
    async ({
      retryCount = 0,
    }: {
      retryCount?: number;
    } = {}): Promise<IapProductDetails[]> => {
      let products: Product[] | undefined;
      let errorMessage;

      try {
        products = await getProducts({ skus });
      } catch (error) {
        errorMessage = toError(error).message;
      }

      const returnedProductIds = products?.map((product) => product.productId);
      const allProductsReturned = !!(skus ?? []).every((productId) =>
        returnedProductIds?.includes(productId),
      );

      if (errorMessage || !allProductsReturned) {
        if (retryCount < FETCH_PRODUCTS_RETRY_COUNT) {
          return fetchProducts({ retryCount: retryCount + 1 });
        }

        if (errorMessage) {
          logger.error(errorMessage);

          return [];
        }
      }

      // Combine our base product details with the prices returned from the stores.
      return PRODUCT_DETAILS.map((productDetails) => {
        const product = products?.find(({ productId }) => productId === productDetails.sku);

        if (!product) {
          logger.error(`No product was returned for SKU: ${productDetails.sku}`);
          return null
        }

        return {
          ...productDetails,
          price: product.price,
          localizedPrice: product.localizedPrice,
        }
      }).filter((item): item is IapProductDetails => !!item);
    },
    [],
  );

  const connectToAppStore = useCallback(
    async () =>
      new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          reject(
            new Error(
              'Timed out while attempting to connect to the store, ' +
                'subscriptions will be unavailable.',
            ),
          );
        }, CONNECT_TIMEOUT);

        void initConnection()
          .then(() => {
            resolve();
            clearTimeout(timer);
          })
          .catch(() => {
            // Already connected to App Store, ignore.
            resolve();
          });
      }),
    [],
  );

  useEffect(() => {
    if (!isConnected) {
      return;
    }

    if (!skus) {
      return;
    }

    void (async () => {
      try {
        await connectToAppStore();
      } catch (err) {
        // This will always fail on an Android simulator as if the Play Store
        // isn't installed then the call will time out, and the Play Store is
        // never installed on a simulator.
        if (!(__DEV__ && Platform.OS === 'android')) {
          logger.error(err);
        }

        return;
      }

      try {
        setIapProducts(await fetchProducts());
      } catch (err) {
        logger.error(err);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected]);

  return { iapProducts };
};
