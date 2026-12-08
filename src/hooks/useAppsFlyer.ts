import { useEffect, useState } from "react"
import appsFlyer, { ConversionData, DeepLinkData } from "react-native-appsflyer"
import { logger } from "../logger"
import { useInternalLink } from "./useInternalLink"
import { RootNavigationRef } from "../utils/RootNavigation"
import { APP_DETAILS } from "../screens/DeeplinkConnection"

const APPS_FLYER_APP_ID = "6447244286"
const APPS_FLYER_DEV_KEY = "QnhnX6TcV96dEBu9KqznM7"

const getString = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value : undefined

/**
 * Conversion data may arrive either as a flat object or nested under a `data`
 * key, depending on the platform and SDK version.
 */
const getConversionAttributes = (res: ConversionData) =>
  (typeof res.data === "object" && res.data ? res.data : res) as Record<
    string,
    unknown
  >

export const useAppsFlyer = (navigationRef: RootNavigationRef) => {
  const { navigateToInternalLink } = useInternalLink(navigationRef)
  const [pendingDeepLinkValue, setPendingDeepLinkValue] = useState<
    string | undefined
  >()

  useEffect(() => {
    const onDeepLinking = (res: DeepLinkData) => {
      const deepLinkValue = getString(res.deepLink?.deep_link_value)

      // If no `deep_link_value` was specified then this is not an AppsFlyer
      // deep link.
      if (!deepLinkValue) {
        return
      }

      logger.debug(`Received AppsFlyer deep link: ${res.deepLink?.link}`)
      logger.debug(`AppsFlyer deep link value: ${deepLinkValue}`)

      // If the navigation ref isn't ready yet then store the deep link data for
      // when it is.
      if (!navigationRef.current) {
        logger.debug(
          "AppsFlyer deep link marked as pending until navigation ref is ready"
        )

        setPendingDeepLinkValue(deepLinkValue)

        return
      }

      void navigateToInternalLink(deepLinkValue)
    }

    const onConversionDataSuccess = (res: ConversionData) => {
      const { af_status: status, campaign } = getConversionAttributes(res)

      if (status === "Organic") {
        return
      }

      const appId = Object.entries(APP_DETAILS).find(
        ([, { appsFlyerCampaignName }]) => appsFlyerCampaignName === campaign
      )?.[0]

      if (!appId) {
        logger.error(`Unknown AppsFlyer campaign: ${campaign}`)

        return
      }

      navigationRef.navigate("DeeplinkConnection", { appId })
    }

    // The deep link listener must be registered before the SDK is initialised
    // otherwise any deep link that launched the app is dropped.
    void appsFlyer.registerDeepLinkListener({ onDeepLinking })

    appsFlyer
      .init({ devKey: APPS_FLYER_DEV_KEY, appId: APPS_FLYER_APP_ID })
      .then(() => {
        logger.debug("AppsFlyer initialised successfully")
      }, logger.error)

    void appsFlyer.registerConversionListener({ onConversionDataSuccess })

    // The SDK no longer starts itself, it must be started once the native
    // session is ready.
    void appsFlyer.registerSessionReadyListener(() => {
      appsFlyer.start().catch(logger.error)
    })

    return () => {
      // Listeners can only be unregistered on Android, the call rejects on iOS.
      appsFlyer.unregisterDeepLinkListener().catch(() => {})
      appsFlyer.unregisterConversionListener().catch(() => {})
    }
  }, [navigateToInternalLink, navigationRef])

  return { pendingDeepLinkValue }
}
