import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ConnectionStackView } from "../components/Screens"
import { View, StyleSheet } from "react-native"
import { SessionTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { navigate } from "../utils/RootNavigation"
import { SvgUri } from "react-native-svg"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"
import Text from "../components/Text"
import Button from "../components/Button"
import Spacer from "../components/Spacer"

type Props = NativeStackScreenProps<ConnectionStackView, "Proposal">

const Proposal = ({ route }: Props) => {
  const { wallet } = useWallet()
  const { client, updatePairings } = useWalletConnect()
  const { proposal } = route.params

  const onApprove = async () => {
    if (!proposal || !client || !wallet) return

    try {
      const {
        id,
        params: { requiredNamespaces, relays },
      } = proposal

      const namespaces: SessionTypes.Namespaces = {}
      Object.keys(requiredNamespaces).forEach((key) => {
        const accounts: string[] = []
        requiredNamespaces[key].chains.map((chain) =>
          accounts.push(`${chain}:${wallet.address}`)
        )
        namespaces[key] = {
          accounts,
          methods: requiredNamespaces[key].methods,
          events: requiredNamespaces[key].events,
        }
      })

      const { acknowledged } = await client.approve({
        id,
        relayProtocol: relays[0].protocol,
        namespaces,
      })

      await acknowledged()

      updatePairings()
      navigate("Wallet")
    } catch (error) {
      alert(error)
      console.log(error)
      navigate("Wallet")
    }
  }

  const onReject = async () => {
    if (!proposal || !client) return

    try {
      const { id } = proposal
      await client.reject({
        id,
        reason: getSdkError("USER_REJECTED_METHODS"),
      })

      navigate("Wallet")
    } catch (error) {
      console.log(error)
    }
  }

  if (!proposal) return null

  const {
    params: { proposer, requiredNamespaces },
  } = proposal

  return (
    <View style={styles.container}>
      <View
        style={{
          height: 96,
          width: 96,
          borderRadius: 26,
          backgroundColor: "#fff",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {proposer.metadata?.icons[0] && (
          <SvgUri width="45" height="45" uri={proposer.metadata?.icons[0]} />
        )}
      </View>
      <Text
        style={{
          marginBottom: 5,
          marginTop: 26,
        }}
        color="primary"
        size="lg"
        weight="700"
      >
        {proposer.metadata.name}
      </Text>
      <Text color="secondary" size="sm">
        {proposer.metadata.url}
      </Text>

      <View
        style={{
          width: "100%",
          backgroundColor: "#013F2D",
          borderRadius: 26,
          padding: 20,
          marginTop: 38,
        }}
      >
        <Text size="lg" weight="700">
          Session Proposal
        </Text>
        {Object.keys(requiredNamespaces).map((chain) => (
          <View key={chain}>
            {requiredNamespaces[chain].methods?.length > 0 ? (
              <>
                <Text color="secondary" weight="700" style={{ marginTop: 15 }}>
                  Methods
                </Text>
                <Text size="sm" style={{ marginTop: 3 }}>
                  {requiredNamespaces[chain].methods.join(", ")}
                </Text>
              </>
            ) : null}
            {requiredNamespaces[chain].events?.length > 0 ? (
              <>
                <Text color="secondary" weight="700" style={{ marginTop: 15 }}>
                  Events
                </Text>
                <Text size="sm" style={{ marginTop: 3 }}>
                  {requiredNamespaces[chain].events.join(", ")}
                </Text>
              </>
            ) : null}
          </View>
        ))}
      </View>

      <Spacer />
      <Spacer />
      <Button onPress={onApprove}>Approve</Button>
      <Spacer />
      <Button onPress={onReject} style="transparent">
        Reject
      </Button>
    </View>
  )
}

export default Proposal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
})
