import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { SessionTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { navigate } from "../utils/RootNavigation"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"

type Props = NativeStackScreenProps<RootStackParamList, "Proposal">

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
      navigate("WalletConnect")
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

      // resetProposal()
      navigate("WalletConnect")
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
      <Text
        style={{
          fontSize: 20,
          fontWeight: "700",
          marginBottom: 10,
        }}
      >
        Session Proposal
      </Text>
      <Text>{proposer.metadata.url}</Text>

      <View style={{ width: "100%", paddingVertical: 20 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
          }}
        >
          Review permissions
        </Text>
        {Object.keys(requiredNamespaces).map((chain) => (
          <View
            key={chain}
            style={{
              backgroundColor: "#E5E5E5",
              width: "100%",
              borderRadius: 10,
              padding: 10,
              marginTop: 10,
            }}
          >
            <Text
              style={{
                fontWeight: "600",
                marginBottom: 5,
              }}
            >
              Methods
            </Text>
            <Text
              style={{
                marginBottom: 15,
              }}
            >
              {requiredNamespaces[chain].methods.join(", ")}
            </Text>
            <Text
              style={{
                fontWeight: "600",
                marginBottom: 5,
              }}
            >
              Events
            </Text>
            <Text>{requiredNamespaces[chain].events.join(", ")}</Text>
          </View>
        ))}
      </View>

      <View
        style={{
          flexDirection: "row",
        }}
      >
        <TouchableOpacity
          style={{
            ...styles.button,
            backgroundColor: "#EF4444",
          }}
          onPress={onReject}
        >
          <Text style={{ color: "#811D1D", fontWeight: "600" }}>Reject</Text>
        </TouchableOpacity>
        <View style={{ width: 10 }} />
        <TouchableOpacity
          style={{
            ...styles.button,
            backgroundColor: "#22C55E",
          }}
          onPress={onApprove}
        >
          <Text style={{ color: "#14532D", fontWeight: "600" }}>Approve</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default Proposal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 10,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    padding: 10,
    fontWeight: "600",
  },
})
