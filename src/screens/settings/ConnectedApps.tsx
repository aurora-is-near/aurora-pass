import { Pressable, ScrollView, Text, View } from "react-native"
import { useState } from "react"
import ModalScreen from "../../components/ModalScreen"
import Container from "../../components/Container"
import useWalletConnect from "../../hooks/useWalletConnect"
import Icon from "../../components/Icon"
import { getDappIcon } from "../../utils/icons"
import useTheme from "../../hooks/useTheme"
import XIconSm from "../../icons/XIconSm"
import Button from "../../components/Button"

const ConnectedApps = () => {
  const { colors } = useTheme()
  const [loading, setLoading] = useState(false)
  const { pairings, disconnectDApp, disconnectAllDApps } = useWalletConnect()
  const hasConnectedApps = pairings.length > 0

  const handleDisconnectAll = async () => {
    setLoading(true)
    await disconnectAllDApps()
    setLoading(false)
  }

  return (
    <ModalScreen className="pt-8">
      <View className="justify-between flex-grow">
        <Container className="flex-1">
          <Text className="text-2xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Connected apps
          </Text>
          <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-500">
            {hasConnectedApps ? (
              <>
                These apps are connected to your wallet{"\n"} through your
                Aurora Pass mobile app.
              </>
            ) : (
              "There are no apps connected to your wallet."
            )}
          </Text>
          {hasConnectedApps && (
            <ScrollView
              className="flex-1 mt-4 border-t border-slate-100"
              alwaysBounceVertical={false}
            >
              {pairings.map((pairing) => (
                <View
                  key={pairing.topic}
                  className="flex-row justify-between items-center px-4 py-3 gap-x-2.5 border-b border-slate-100"
                >
                  <View className="flex-row items-center gap-x-2.5">
                    <Icon
                      className="w-10 h-10 rounded-xl"
                      bgClassName="bg-gray-100"
                      url={getDappIcon(pairing.peerMetadata)}
                    />
                    <Text className="text-sm font-sans-medium text-slate-900">
                      {pairing.peerMetadata?.name}
                    </Text>
                  </View>
                  <Pressable
                    onPress={async () =>
                      disconnectDApp(pairing.peerMetadata?.url)
                    }
                    className="items-center justify-center w-10 h-10"
                  >
                    <XIconSm height={20} width={20} color={colors.slate[500]} />
                  </Pressable>
                </View>
              ))}
              <View className="h-4" />
            </ScrollView>
          )}
        </Container>

        {hasConnectedApps && (
          <Container className="gap-3 p-4 border-t border-slate-200">
            <Button loading={loading} onPress={handleDisconnectAll}>
              Disconnect all
            </Button>
          </Container>
        )}
      </View>
    </ModalScreen>
  )
}

export default ConnectedApps
