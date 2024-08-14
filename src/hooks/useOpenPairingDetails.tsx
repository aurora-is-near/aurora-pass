import { PairingTypes } from "@walletconnect/types"
import { Pressable, Text, View } from "react-native"
import * as Linking from "expo-linking"
import { useBottomSheet } from "../providers/BottomSheetProvider"
import Icon from "../components/Icon"
import { getDappIcon } from "../utils/icons"
import GlobeIcon from "../icons/GlobeIcon"
import { COLORS } from "../constants/theme"
import ExternalLinkIcon from "../icons/ExternalLinkIcon"
import { removeProtocol } from "../utils/helpers"
import { useAnalytics } from "./useAnalytics"
import ButtonNew from "../components/ButtonNew"
import useWalletConnect from "./useWalletConnect"

const OPEN_APP_TEXT = "Open app"

const useOpenPairingDetails = () => {
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()
  const { logEvent } = useAnalytics()
  const { deletePairing } = useWalletConnect()

  const openApp = (pairing: PairingTypes.Struct) => {
    if (!pairing.peerMetadata?.url) {
      return
    }

    Linking.openURL(pairing.peerMetadata.url)
    logEvent("button_click", {
      click_text: OPEN_APP_TEXT,
      click_url: pairing.peerMetadata.url,
    })
  }

  const openPairingDetails = (pairing: PairingTypes.Struct) => {
    if (!pairing) {
      return
    }

    showBottomSheet({
      content: (
        <View className="items-center w-full">
          <View className="flex-shrink-0 h-[72] w-[72] rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
            {!!pairing.peerMetadata?.icons.length && (
              <Icon
                className="w-full h-full"
                url={getDappIcon(pairing.peerMetadata)}
                iconSize={50}
              />
            )}
          </View>

          <Text className="mt-3 text-2xl leading-7 tracking-tighter text-center text-slate-900 font-sans-bold">
            {pairing.peerMetadata?.name ?? "Unknown app"}
          </Text>
          {!!pairing.peerMetadata?.description && (
            <View className="w-full p-4 mt-4 bg-slate-100 rounded-xl">
              <Text className="font-sans text-sm text-slate-900">
                {pairing.peerMetadata.description}
              </Text>
            </View>
          )}

          {pairing.peerMetadata?.url && (
            <View className="flex-row items-center justify-between w-full p-4 mt-1 bg-slate-100 rounded-xl">
              <View className="flex-row items-center gap-x-1.5">
                <GlobeIcon height={16} width={16} color={COLORS.slate[500]} />
                <Text className="mt-0.5 text-slate-500 text-sm leading-none font-sans-medium">
                  Site
                </Text>
              </View>
              <Pressable
                className="py-1.5 -my-1.5 flex-row items-center gap-x-1.5"
                onPress={() => openApp(pairing)}
              >
                <Text className="text-sm leading-none text-green-600 underline font-sans-medium">
                  {removeProtocol(pairing.peerMetadata.url)}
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
        <ButtonNew
          type="secondary"
          onPress={async () => {
            await deletePairing(pairing.topic)
            hideBottomSheet()
          }}
        >
          Disconnect
        </ButtonNew>,
        <ButtonNew onPress={() => openApp(pairing)}>Open app</ButtonNew>,
      ],
    })
  }

  return { openPairingDetails }
}

export default useOpenPairingDetails
