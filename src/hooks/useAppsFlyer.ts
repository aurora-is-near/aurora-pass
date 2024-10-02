import { useEffect, useState } from "react"
import appsFlyer, {
  ConversionData,
  UnifiedDeepLinkData,
} from "react-native-appsflyer"
import { logger } from "../logger"
import { useInternalLink } from "./useInternalLink"
import { RootNavigationRef } from "../utils/RootNavigation"
import { APP_DETAILS } from "../screens/DeeplinkConnection"

const APPS_FLYER_APP_ID = "6447244286"
const APPS_FLYER_DEV_KEY = "QnhnX6TcV96dEBu9KqznM7"

export const useAppsFlyer = (navigationRef: RootNavigationRef) => {
  const { navigateToInternalLink } = useInternalLink(navigationRef)
  const [pendingDeepLinkData, setPendingDeepLinkData] = useState<
    UnifiedDeepLinkData | undefined
  >()

  useEffect(() => {
    const deepLinkCallback = (res: UnifiedDeepLinkData) => {
      const deepLinkValue = res.data.deep_link_value

      // If no `deep_link_value` was specified then this is not an AppsFlyer
      // deep link.
      if (!deepLinkValue) {
        return
      }

      logger.debug(`Received AppsFlyer deep link: ${res.data.link}`)
      logger.debug(`AppsFlyer deep link value: ${deepLinkValue}`)

      // If the navigation ref isn't ready yet then store the deep link data for
      // when it is.
      if (!navigationRef.current) {
        logger.debug(
          "AppsFlyer deep link marked as pending until navigation ref is ready"
        )

        setPendingDeepLinkData(res)

        return
      }

      void navigateToInternalLink(deepLinkValue)
    }

    const onDeepLinkUnsubscribe = appsFlyer.onDeepLink(deepLinkCallback)

    appsFlyer.onInstallConversionData((res: ConversionData) => {
      if (res.data.af_status === "Organic") {
        return
      }

      const { campaign } = res.data
      const appId = Object.entries(APP_DETAILS).find(
        ([, { appsFlyerCampaignName }]) => appsFlyerCampaignName === campaign
      )?.[0]

      if (!appId) {
        logger.error(`Unknown AppsFlyer campaign: ${campaign}`)

        return
      }

      navigationRef.navigate("DeeplinkConnection", { appId })
    })

    appsFlyer.initSdk(
      {
        devKey: APPS_FLYER_DEV_KEY,
        appId: APPS_FLYER_APP_ID,
        isDebug: false,
        onInstallConversionDataListener: true,
        timeToWaitForATTUserAuthorization: 10,
        onDeepLinkListener: true,
      },
      () => {
        logger.debug("AppsFlyer initialised successfully")
      },
      logger.error
    )

    return () => {
      onDeepLinkUnsubscribe()
    }
  }, [navigateToInternalLink, navigationRef])

  return { pendingDeepLinkData }
}
