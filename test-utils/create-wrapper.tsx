import { ReactNode } from "react"
import { QueryCache, QueryClient, QueryClientProvider } from "react-query"
import { createQueryClient } from "./create-query-client"
import {
  ISessionContext,
  SessionContext,
} from "../src/providers/SessionProvider"
import { mockUser } from "./mock-user"
import {
  AlertModalContext,
  IAlertModalContext,
} from "../src/providers/AlertModalProvider"
import { UseWalletContext, UseWalletContextType } from "../src/hooks/useWallet"

type CreateWrapperProps = {
  queryClient?: QueryClient
  queryCache?: QueryCache
  sessionContext?: Partial<ISessionContext>
  alertModalContext?: Partial<IAlertModalContext>
  walletContext?: Partial<UseWalletContextType>
}

type WrapperProps = {
  children: ReactNode
}

export const createWrapper = ({
  queryClient,
  queryCache,
  sessionContext,
  alertModalContext,
  walletContext,
}: CreateWrapperProps = {}) => {
  return function ({ children }: WrapperProps) {
    return (
      <QueryClientProvider
        client={queryClient ?? createQueryClient({ queryCache })}
      >
        <SessionContext.Provider
          value={{
            session: {
              access_token: "mock-access-token",
              refresh_token: "mock-refresh-token",
              expires_in: 3600,
              token_type: "bearer",
              user: mockUser,
            },
            refreshSession: () =>
              new Promise((resolve) => {
                resolve(null)
              }),
            endSession: () =>
              new Promise((resolve) => {
                resolve()
              }),
            setAuthErrorMessage: () => {},
            handleAuthCallback: () => {},
            ...sessionContext,
          }}
        >
          <AlertModalContext.Provider
            value={{
              showAlertModal: () => {},
              ...alertModalContext,
            }}
          >
            <UseWalletContext.Provider
              value={{
                walletAddress: "0x1234567890",
                createWallet: async () => {},
                importWallet: async () => {},
                deleteWallet: async () => {},
                getSignerWallet: async () => undefined,
                getMnemonic: async () => "mock-mnemonic",
                hasValidWallet: async () => true,
                ...walletContext,
              }}
            >
              {children}
            </UseWalletContext.Provider>
          </AlertModalContext.Provider>
        </SessionContext.Provider>
      </QueryClientProvider>
    )
  }
}
