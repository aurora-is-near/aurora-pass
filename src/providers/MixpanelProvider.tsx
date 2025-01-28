import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
} from "react"
import { Mixpanel } from "mixpanel-react-native"
import { useAppVisibilityListener } from "../hooks/useAppVisibilityListener"
import { env } from "../env"
import { useSession } from "../hooks/useSession"

type Event = {
  "Connect to dApp": { name: string }
  "Send asset": { asset: string; amount: string; chain: string }
  "Create wallet": undefined
  "Import wallet": undefined
  "Backup done": undefined
}

type TrackEvent = <
  TEventName extends keyof Event,
  TProperties extends Event[TEventName]
>(
  name: TEventName,
  ...properties: undefined extends TProperties ? [] : [TProperties]
) => void

type MixpanelContextType = {
  trackEvent: TrackEvent
  reset: () => void
}

const mixpanelToken = __DEV__
  ? env.MIXPANEL_PROJECT_TOKEN_DEV
  : env.MIXPANEL_PROJECT_TOKEN

export const MixpanelContext = createContext<MixpanelContextType | undefined>(
  undefined
)

const mixpanel = new Mixpanel(mixpanelToken, true, false)
mixpanel.init()

const MixpanelProvider = ({ children }: { children: ReactNode }) => {
  const { session } = useSession()

  // Identify user after session is set
  useEffect(() => {
    if (!session) {
      return
    }

    mixpanel.identify(session.user.id)
  }, [session])

  // Send data to Mixpanel when app is backgrounded
  useAppVisibilityListener((isVisible) => {
    if (!isVisible) {
      mixpanel.flush()
    }
  })

  const trackEvent: TrackEvent = useCallback(
    (name, ...properties) => mixpanel.track(name, properties[0]),
    []
  )

  const reset = useCallback(() => mixpanel.reset(), [])

  const ctx = useMemo(
    (): MixpanelContextType => ({
      trackEvent,
      reset,
    }),
    [trackEvent, reset]
  )

  return (
    <MixpanelContext.Provider value={ctx}>{children}</MixpanelContext.Provider>
  )
}

export default MixpanelProvider
