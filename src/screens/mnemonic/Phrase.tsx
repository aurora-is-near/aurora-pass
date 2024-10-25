import { useEffect, useState } from "react"
import { Pressable, ScrollView, Text, View } from "react-native"
import * as Clipboard from "expo-clipboard"
import AsyncStorage from "@react-native-async-storage/async-storage"
import useTheme from "../../hooks/useTheme"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import useWallet from "../../hooks/useWallet"
import { logger } from "../../logger"
import { SecureScreen } from "../../components/SecureScreen"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../../errors"
import {
  showUnauthenticatedDeviceAlert,
  showUnsecuredDeviceAlert,
} from "../../utils/alerts"
import Checkbox from "../../components/Checkbox"
import ModalScreen from "../../components/ModalScreen"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"
import Container from "../../components/Container"
import InfoIconSm from "../../icons/InfoIconSm"
import Button from "../../components/Button"
import CopyIconSolid from "../../icons/CopyIconSolid"
import CheckIconSm from "../../icons/CheckIconSm"
import { BACKUP_DONE } from "../../utils/constants"

const MnemonicPhrase = ({
  children,
  number,
}: {
  children: string
  number: number
}) => (
  <View className="flex-row items-center">
    <View className="items-center justify-center w-6 h-6 rounded-full bg-slate-200">
      <Text className="text-slate-900 leading-none text-sm font-sans-medium mt-0.5">
        {number}
      </Text>
    </View>
    <Text className="ml-2.5 text-slate-900 text-base leading-none font-sans-medium">
      {children}
    </Text>
  </View>
)

const Phrase = () => {
  const { colors } = useTheme()
  const [checked, setChecked] = useState(false)
  const [didCopy, setDidCopy] = useState(false)
  const [mnemonic, setMnemonic] = useState<string[]>(Array(12).fill(""))
  const { getMnemonic } = useWallet()
  const [backupDone, setBackupDone] = useState(false)
  const canGoBack = navigationRef.canGoBack()

  useEffect(() => {
    ;(async () => {
      const backupDone = await AsyncStorage.getItem(BACKUP_DONE)

      if (backupDone) {
        setBackupDone(true)
      }
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      let mnemonic

      try {
        mnemonic = await getMnemonic({ alwaysAuthenticate: true })
      } catch (error) {
        navigationRef.goBack()

        if (error instanceof UnsecuredDeviceError) {
          showUnsecuredDeviceAlert()

          return
        }

        if (error instanceof UnauthenticatedDeviceError) {
          showUnauthenticatedDeviceAlert()

          return
        }

        logger.error(error)

        return
      }

      setMnemonic(mnemonic.split(" "))
    })()
  }, [getMnemonic])

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)

      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  const copyMnemonic = async () => {
    await Clipboard.setStringAsync(mnemonic.join(" "))
    setDidCopy(true)
  }

  return (
    <SecureScreen>
      <ModalScreen>
        <ScrollView
          alwaysBounceVertical={false}
          contentContainerClassName="flex-grow"
        >
          <Container className="flex-row items-center justify-between">
            {canGoBack ? (
              <Pressable
                onPress={() => navigationRef.goBack()}
                aria-label="Go back"
                className="p-2.5 -ml-2.5"
              >
                <ArrowLeftSmIcon
                  height={20}
                  width={20}
                  color={colors.slate[900]}
                />
              </Pressable>
            ) : (
              <View className="w-6" />
            )}
            <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
              Your recovery phrase
            </Text>
            <View className="w-6" />
          </Container>

          <Container className="flex-grow">
            <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-500">
              Write down your recovery phrase in the correct order and store it
              in a safe place.
            </Text>
            <View className="flex-row px-4 py-2 mt-4 bg-orange-100 rounded-xl">
              <InfoIconSm height={20} width={20} color="#FB923C" />
              <Text className="ml-2 text-sm leading-tight text-orange-900 font-sans-medium">
                Never share your recovery phrase with anyone. Store it securely!
              </Text>
            </View>
            <View className="flex-row p-6 mt-4 bg-slate-50 rounded-xl">
              <View className="w-1/2 gap-y-4">
                {mnemonic.slice(0, 6).map((word: string, index) => (
                  <MnemonicPhrase key={index} number={index + 1}>
                    {word}
                  </MnemonicPhrase>
                ))}
              </View>
              <View className="w-1/2 gap-y-4">
                {mnemonic.slice(6, 12).map((word: string, index) => (
                  <MnemonicPhrase key={index} number={index + 7}>
                    {word}
                  </MnemonicPhrase>
                ))}
              </View>
            </View>
            <Button
              className="mt-4"
              type="outline"
              size="sm"
              onPress={copyMnemonic}
            >
              {didCopy ? (
                <CheckIconSm
                  color={colors.slate[900]}
                  style={{
                    height: 20,
                    width: 20,
                  }}
                />
              ) : (
                <CopyIconSolid
                  color={colors.slate[900]}
                  style={{
                    height: 20,
                    width: 20,
                  }}
                />
              )}
              Copy to clipboard
            </Button>
          </Container>

          <Container className="gap-3 p-4 border-t border-slate-200">
            {backupDone ? (
              <Button
                type="outline"
                onPress={() =>
                  canGoBack
                    ? navigationRef.goBack()
                    : navigationRef.navigate("Settings", {
                        screen: "WalletSettings",
                      })
                }
              >
                Close
              </Button>
            ) : (
              <>
                <Checkbox
                  text="I understand that if I lose my recovery phrase, I will lose access to my funds"
                  checked={checked}
                  setChecked={setChecked}
                />
                <Button
                  disabled={!checked || !mnemonic.length}
                  onPress={() => navigate("MnemonicTest")}
                >
                  Continue
                </Button>
              </>
            )}
          </Container>
        </ScrollView>
      </ModalScreen>
    </SecureScreen>
  )
}

export default Phrase
