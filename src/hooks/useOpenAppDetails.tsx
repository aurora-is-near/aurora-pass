import { Pressable, Text, View } from "react-native"
import * as Linking from "expo-linking"
import { useBottomSheet } from "../providers/BottomSheetProvider"
import Icon from "../components/Icon"
import GlobeIcon from "../icons/GlobeIcon"
import { COLORS } from "../constants/theme"
import ExternalLinkIcon from "../icons/ExternalLinkIcon"
import { removeProtocol } from "../utils/helpers"
import { useAnalytics } from "./useAnalytics"
import ButtonNew from "../components/ButtonNew"

const OPEN_APP_TEXT = "Open app"

const useOpenAppDetails = () => {
  const { showBottomSheet } = useBottomSheet()
  const { logEvent } = useAnalytics()

  const openApp = (url: string) => {
    if (!url) {
      return
    }

    Linking.openURL(url)
    logEvent("button_click", {
      click_text: OPEN_APP_TEXT,
      click_url: url,
    })
  }

  const openAppDetails = (app: any) => {
    if (!app) {
      return
    }

    showBottomSheet({
      content: (
        <View className="items-center w-full">
          <Icon
            className="flex-shrink-0 h-[72] w-[72] rounded-2xl"
            bgClassName="bg-slate-200"
            url={app.logo.url}
          />
          <Text className="mt-3 text-2xl leading-7 tracking-tighter text-center text-slate-900 font-sans-bold">
            {app.name}
          </Text>
          <Text className="mt-1 font-sans text-base leading-5 text-center text-slate-500">
            {app.description}
          </Text>
          {app.website && (
            <View className="flex-row items-center justify-between w-full p-4 mt-5 bg-slate-100 rounded-xl">
              <View className="flex-row items-center gap-x-1.5">
                <GlobeIcon height={16} width={16} color={COLORS.slate[500]} />
                <Text className="mt-0.5 text-slate-500 text-sm leading-none font-sans-medium">
                  Site
                </Text>
              </View>
              <Pressable
                className="py-1.5 -my-1.5 flex-row items-center gap-x-1.5"
                onPress={() => openApp(app.website)}
              >
                <Text className="text-sm leading-none text-green-600 underline font-sans-medium">
                  {removeProtocol(app.website)}
                </Text>
                <ExternalLinkIcon
                  color={COLORS.green[600]}
                  width={16}
                  height={16}
                />
              </Pressable>
            </View>
          )}
        </View>
      ),
      buttons: [
        <ButtonNew onPress={() => openApp(app.website)}>
          {OPEN_APP_TEXT}
        </ButtonNew>,
      ],
    })
  }

  return { openAppDetails }
}

export default useOpenAppDetails
