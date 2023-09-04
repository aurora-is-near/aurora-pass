import React, { createContext, useMemo, useState } from "react"

interface IDeepLinkConnectionContext {
  setDeepLinkAppId: (AppId: string | null) => void
  deepLinkAppId: string | null
}

type DeepLinkConnectionProviderProps = {
  children: React.ReactNode
}

export const DeepLinkConnectionContext =
  createContext<IDeepLinkConnectionContext>({
    setDeepLinkAppId: () => {},
    deepLinkAppId: null,
  })

export const DeepLinkConnectionProvider: React.FC<
  DeepLinkConnectionProviderProps
> = ({ children }) => {
  const [deepLinkAppId, setDeepLinkAppId] = useState<string | null>(null)

  const ctx = useMemo(
    (): IDeepLinkConnectionContext => ({
      setDeepLinkAppId,
      deepLinkAppId,
    }),
    [deepLinkAppId]
  )

  return (
    <DeepLinkConnectionContext.Provider value={ctx}>
      {children}
    </DeepLinkConnectionContext.Provider>
  )
}
