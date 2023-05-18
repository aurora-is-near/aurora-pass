import React, { useContext, useMemo } from 'react';
import { Product } from 'react-native-iap';

interface IIapContext {
  products: Product[];
}

type IapProviderProps = {
  children: React.ReactNode;
  products: Product[];
};

export const IapContext = React.createContext<IIapContext>({
  products: [],
});

export const IapProvider: React.FC<IapProviderProps> = ({
  children,
  products,
}) => {
  const value = useMemo(
    (): IIapContext => ({ products }),
    [products],
  );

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
