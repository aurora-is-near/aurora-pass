import {
  getAnalytics,
  logEvent as logAnalyticsEvent,
} from "@react-native-firebase/analytics"
import { useCallback } from "react"

export type AnalyticsEvent = {
  screen_view: {
    screen_name: string
    screen_class: string
  }
  button_click: {
    click_text: string
    click_url?: string
  }
  search: {
    search_term: string
    search_type?: string
  }
  select_content: {
    content_type: string
    content_id: string
  }
  share: {
    method: string
  }
}

export const useAnalytics = () => {
  const logEvent = useCallback(
    <T extends keyof AnalyticsEvent>(
      eventName: T,
      data?: AnalyticsEvent[T]
    ) => {
      void logAnalyticsEvent(getAnalytics(), eventName as string, data)
    },
    []
  )

  return { logEvent }
}
