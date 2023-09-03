import { useEffect, useState } from "react"
import appsFlyer, { UnifiedDeepLinkData } from "react-native-appsflyer"
import { logger } from "../logger"
import { useInternalLink } from "./useInternalLink"
import { RootNavigationRef } from "../utils/RootNavigation"

const APPS_FLYER_APP_ID = "6447244286"
const APPS_FLYER_DEV_KEY = "QnhnX6TcV96dEBu9KqznM7"

export const useAppsFlyer = (navigationRef: RootNavigationRef) => {
  const { navigateToInternalLink } = useInternalLink(navigationRef)
  const [pendingDeepLinkData, setPendingDeepLinkData] = useState<
    UnifiedDeepLinkData | undefined
  >()

  useEffect(() => {
    const deepLinkCallback = (res: UnifiedDeepLinkData) => {
      // If the navigation ref isn't ready yet then store the deep link data for
      // when it is.
      if (!navigationRef.current) {
        setPendingDeepLinkData(res)

        return
      }

      if (!res.data.deepLinkStatus) {
        return
      }

      const link = res.data.deep_link_value ?? res.data.link

      if (link) {
        void navigateToInternalLink(link)
      }
    }

    const onDeepLinkUnsubscribe = appsFlyer.onDeepLink(deepLinkCallback)

    appsFlyer.initSdk(
      {
        devKey: APPS_FLYER_DEV_KEY,
        appId: APPS_FLYER_APP_ID,
        isDebug: false,
        onInstallConversionDataListener: false,
        timeToWaitForATTUserAuthorization: 10,
        onDeepLinkListener: true,
      },
      () => {},
      logger.error
    )

    return () => {
      onDeepLinkUnsubscribe()
    }
  }, [navigateToInternalLink, navigationRef])

  return { pendingDeepLinkData }
}
