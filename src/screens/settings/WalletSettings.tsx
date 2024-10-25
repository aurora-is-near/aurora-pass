import { Image, Pressable, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import * as Clipboard from "expo-clipboard"
import { useEffect, useState } from "react"
import useWallet from "../../hooks/useWallet"
import useBalances from "../../hooks/useBalances"
import { midTruncate } from "../../utils/helpers"
import Container from "../../components/Container"
import { COPY_ADDRESS_TEXT } from "../../components/wallet/Balance"
import { useAnalytics } from "../../hooks/useAnalytics"
import CheckIconSm from "../../icons/CheckIconSm"
import CopyIcon from "../../icons/CopyIcon"
import useTheme from "../../hooks/useTheme"
import { navigate } from "../../utils/RootNavigation"
import QRCodeIcon from "../../icons/QRCodeIcon"
import formatMoney from "../../utils/formatMoney"
import SettingsButton from "../../components/SettingsButton"
import useWalletConnect from "../../hooks/useWalletConnect"
import useOpenReceiveModal from "../../hooks/useOpenReceiveModal"
import Switch from "../../components/Switch"
import { useUserProfile } from "../../hooks/useUserProfile"

const WalletSettings = () => {
  const { colors } = useTheme()
  const { pairings } = useWalletConnect()
  const pairingsAmount = pairings.length
  const analytics = useAnalytics()
  const [didCopy, setDidCopy] = useState(false)
  const openReceiveModal = useOpenReceiveModal()
  const { userProfile, updateUserProfile } = useUserProfile()
  const showTestnetAssets = userProfile?.show_testnet_assets ?? true

  const setShowTestnetAssets = (value: boolean) =>
    updateUserProfile({ show_testnet_assets: value })

  const { walletAddress: address } = useWallet()
  const { portfolioValue, portfolioValueLoading } = useBalances()

  const copyAddress = async () => {
    if (!address) {
      return
    }

    analytics.logEvent("button_click", { click_text: COPY_ADDRESS_TEXT })
    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)
      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  return (
    <ScrollView
      className="bg-slate-50"
      contentContainerClassName="flex-grow pt-4"
      alwaysBounceVertical={false}
    >
      <SafeAreaView edges={["bottom", "left", "right"]}>
        <Container className="gap-y-4">
          <View className="relative h-44 bg-slate-700 rounded-[20] overflow-hidden justify-between p-4">
            <Image
              source={require("../../images/AuroraTriangleBlur.png")}
              className="absolute -top-[50] -right-[90] w-[290] h-[290]"
            />

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-sm leading-none text-white font-sans-medium">
                  My wallet
                </Text>
                <Text className="leading-none font-sans-medium text-slate-300 font-xs mt-1.5">
                  {midTruncate(address)}
                </Text>
              </View>
              <View className="gap-x-2.5 flex-row">
                <Pressable
                  onPress={copyAddress}
                  className="items-center justify-center w-8 h-8 rounded-lg bg-slate-50/15"
                  accessibilityLabel={COPY_ADDRESS_TEXT}
                >
                  {didCopy ? (
                    <CheckIconSm
                      height={16}
                      width={16}
                      color={colors.slate[50]}
                    />
                  ) : (
                    <CopyIcon height={16} width={16} color={colors.slate[50]} />
                  )}
                </Pressable>
                <Pressable
                  onPress={() => openReceiveModal()}
                  className="items-center justify-center w-8 h-8 rounded-lg bg-slate-50/15"
                  accessibilityLabel="Receive assets"
                >
                  <QRCodeIcon height={16} width={16} color={colors.slate[50]} />
                </Pressable>
              </View>
            </View>

            <View className="mt-4">
              {!portfolioValueLoading && (
                <>
                  <Text className="text-2xl leading-7 tracking-tighter text-white font-sans-bold">
                    ${formatMoney(portfolioValue)}
                  </Text>
                  <Text className="mt-1.5 text-xs leading-none text-slate-300 font-sans-medium">
                    Total balance &middot; USD
                  </Text>
                </>
              )}
            </View>
          </View>

          <View
            className="bg-white shadow-light rounded-xl"
            style={{
              elevation: 10,
            }}
          >
            <View className="overflow-hidden rounded-xl">
              <SettingsButton onPress={() => navigate("Mnemonic")} showBorder>
                Recovery phrase
              </SettingsButton>
              <SettingsButton
                onPress={() =>
                  navigate("Settings", { screen: "ConnectedApps" })
                }
                showBorder
              >
                Connected apps{" "}
                <Text className="text-slate-500">({pairingsAmount})</Text>
              </SettingsButton>
              <View className="flex-row items-center justify-between px-4 py-3 bg-white">
                <Text className="text-base leading-none font-sans-medium text-slate-900">
                  Display testnet tokens
                </Text>
                <Switch
                  value={showTestnetAssets}
                  onValueChange={(newValue: boolean) =>
                    setShowTestnetAssets(newValue)
                  }
                />
              </View>
            </View>
          </View>
        </Container>
      </SafeAreaView>
    </ScrollView>
  )
}

export default WalletSettings
