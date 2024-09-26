import { createContext, ReactNode, useContext, useEffect, useMemo } from "react"
import { Mixpanel } from "mixpanel-react-native"
import { useSession } from "../providers/SessionProvider"
import { useAppVisibilityListener } from "./useAppVisibilityListener"
import { env } from "../env"

type EventName =
  | "Connect to dApp"
  | "Send asset"
  | "Create wallet"
  | "Import wallet"
  | "Backup done"

type EventProperties = {
  "Connect to dApp": { name: string }
  "Send asset": { asset: string; amount: string; chain: string }
  "Create wallet": undefined
  "Import wallet": undefined
  "Backup done": undefined
}

type MixpanelContextType = {
  trackEvent: (name: EventName, properties?: EventProperties[EventName]) => void
  reset: () => void
}

const mixpanelToken = __DEV__
  ? env.MIXPANEL_PROJECT_TOKEN_DEV
  : env.MIXPANEL_PROJECT_TOKEN

const MixpanelContext = createContext<MixpanelContextType | undefined>(
  undefined
)

export const MixpanelProvider = ({ children }: { children: ReactNode }) => {
  const { session } = useSession()

  const mixpanel = useMemo(() => new Mixpanel(mixpanelToken, true, false), [])
  mixpanel.init()

  // Identify user after session is set
  useEffect(() => {
    if (!session) {
      return
    }

    mixpanel.identify(session.user.id)
  }, [session, mixpanel])

  // Send data to Mixpanel when app is backgrounded
  useAppVisibilityListener((isVisible) => {
    if (!isVisible) {
      mixpanel.flush()
    }
  })

  const trackEvent = <T extends EventName>(
    name: T,
    properties?: EventProperties[T] extends undefined
      ? never
      : EventProperties[T]
  ) => mixpanel.track(name, properties)

  const reset = () => mixpanel.reset()

  return (
    <MixpanelContext.Provider
      value={{
        trackEvent,
        reset,
      }}
    >
      {children}
    </MixpanelContext.Provider>
  )
}

export const useMixpanel = () => {
  const context = useContext(MixpanelContext)

  if (!context) {
    throw new Error("useMixpanel must be used within MixpanelContext")
  }

  return context
}

export default useMixpanel
