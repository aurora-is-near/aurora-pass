import React, { useCallback, useContext, useMemo } from 'react';
import { IapProductDetails } from '../types/custom';
import { requestPurchase } from 'react-native-iap';

interface IIapContext {
  iapProducts: IapProductDetails[]
  purchase: (sku: string) => void
}

type IapProviderProps = {
  children: React.ReactNode
  iapProducts: IapProductDetails[]
};

export const IapContext = React.createContext<IIapContext>({
  iapProducts: [],
  purchase: () => {},
});

export const IapProvider: React.FC<IapProviderProps> = ({
  children,
  iapProducts,
}) => {
  const purchase = useCallback(async (sku: string) => {
    await requestPurchase({
      sku,
      andDangerouslyFinishTransactionAutomaticallyIOS: false,
    })
  }, [])

  const value = useMemo(
    (): IIapContext => ({ iapProducts, purchase }),
    [iapProducts, purchase],
  )

  return (
    <IapContext.Provider value={value}>{children}</IapContext.Provider>
  );
};

export const useIap = () => {
  const context = useContext(IapContext)

  if (!context) {
    throw new Error("useIap must be used within IapContext")
  }

  return context
}
