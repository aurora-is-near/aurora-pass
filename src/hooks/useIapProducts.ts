import { useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  Product,
  initConnection,
  getProducts,
} from 'react-native-iap';
import { toError } from '../utils/errors';
import { useNetInfo } from '@react-native-community/netinfo';

const FETCH_PRODUCTS_RETRY_COUNT = 2;
const CONNECT_TIMEOUT = __DEV__ ? 1000 : 5000;
const SKUS = Platform.select({
  ios: ['transactions_500'],
  default: [],
});

export const useIapProducts = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const { isConnected } = useNetInfo();

  /**
   * Retrieves the product details from the stores.
   */
  const fetchProducts = useCallback(
    async ({
      retryCount = 0,
    }: {
      retryCount?: number;
    } = {}): Promise<Product[]> => {
      let results: Product[] | undefined;
      let errorMessage;

      try {
        results = await getProducts({
          skus: Platform.select({
            ios: SKUS,
            default: [],
          }),
        });
      } catch (error) {
        errorMessage = toError(error).message;
      }

      const returnedProductIds = results?.map((item) => item.productId);
      const allProductsReturned = !!(SKUS ?? []).every((productId) =>
        returnedProductIds?.includes(productId),
      );

      if (errorMessage || !allProductsReturned) {
        if (retryCount < FETCH_PRODUCTS_RETRY_COUNT) {
          return fetchProducts({ retryCount: retryCount + 1 });
        }

        if (errorMessage) {
          console.error(errorMessage);

          return [];
        }

        if (!allProductsReturned) {
          console.error(
            'All of the configured products were not returned. ' +
              `Expected "${SKUS?.join(
                ', ',
              )}" received "${returnedProductIds?.join(', ')}"`,
          );
        }
      }

      return (
        products.sort(
          (a, b) => SKUS.indexOf(b.productId) - SKUS.indexOf(a.productId),
        ) ?? []
      );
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
      setIsLoading(false);

      return;
    }

    if (!SKUS) {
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
          console.error(err);
        }

        setIsLoading(false);

        return;
      }

      setProducts(await fetchProducts());
      setIsLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected]);

  return { isLoading, products };
};
