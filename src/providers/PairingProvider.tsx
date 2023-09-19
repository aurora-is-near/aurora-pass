import React, { createContext, useMemo, useState } from "react"

interface IPairingProviderContext {
  setIsPairingViaDeepLink: (isPairing: boolean) => void
  isPairingViaDeepLink: boolean
}

type PairingProviderProviderProps = {
  children: React.ReactNode
}

export const PairingProviderContext = createContext<IPairingProviderContext>({
  setIsPairingViaDeepLink: () => {},
  isPairingViaDeepLink: false,
})

export const PairingProviderProvider: React.FC<
  PairingProviderProviderProps
> = ({ children }) => {
  const [isPairingViaDeepLink, setIsPairingViaDeepLink] =
    useState<boolean>(false)

  const ctx = useMemo(
    (): IPairingProviderContext => ({
      setIsPairingViaDeepLink,
      isPairingViaDeepLink,
    }),
    [isPairingViaDeepLink]
  )

  return (
    <PairingProviderContext.Provider value={ctx}>
      {children}
    </PairingProviderContext.Provider>
  )
}
