import { ReactNode } from "react"
import { QueryCache, QueryClient, QueryClientProvider } from "react-query"
import { createQueryClient } from "./create-query-client"
import {
  ISessionContext,
  SessionContext,
} from "../src/providers/SessionProvider"

type CreateWrapperProps = {
  queryClient?: QueryClient
  queryCache?: QueryCache
  sessionContext?: ISessionContext
}

type WrapperProps = {
  children: ReactNode
}

export const createWrapper = ({
  queryClient,
  queryCache,
  sessionContext,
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
              user: {
                id: "mock-user-id",
                email: "mock-user-email",
                app_metadata: {},
                user_metadata: {},
                aud: "mock-aud",
                created_at: "mock-created-at",
              },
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
          {children}
        </SessionContext.Provider>
      </QueryClientProvider>
    )
  }
}
