import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { navigate } from "../utils/RootNavigation"
import { getSignParamsMessage } from "../utils/helpers"
import {
  approveEIP155Request,
  rejectEIP155Request,
} from "../utils/EIP155RequestHelperUtil"
import useWalletConnect from "../hooks/useWalletConnect"

type Props = NativeStackScreenProps<RootStackParamList, "Request">

const Request = ({ route }: Props) => {
  const { client } = useWalletConnect()
  const { requestEvent, requestSession } = route.params

  // Ensure request and wallet are defined
  if (!requestEvent || !requestSession) {
    return (
      <View>
        <Text>Missing request data</Text>
      </View>
    )
  }

  // Get required request data
  const { topic, params } = requestEvent
  const { request } = params

  // Get message, convert it to UTF8 string if it is valid hex
  const message = getSignParamsMessage(request.params)

  // Handle approve action (logic varies based on request method)
  async function onApprove() {
    if (requestEvent) {
      const response = await approveEIP155Request(requestEvent)
      await client?.respond({
        topic,
        response,
      })
      navigate("Wallet")
    }
  }

  // Handle reject action
  async function onReject() {
    if (requestEvent) {
      const response = rejectEIP155Request(requestEvent)
      await client?.respond({
        topic,
        response,
      })
      navigate("Wallet")
    }
  }

  return (
    <View style={styles.container}>
      <Text
        style={{
          fontSize: 20,
          fontWeight: "700",
          marginBottom: 10,
        }}
      >
        Sign message
      </Text>
      <Text>{requestSession.peer.metadata.url}</Text>

      <View style={{ width: "100%", paddingVertical: 20 }}>
        <View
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
            Message
          </Text>
          <Text
            style={{
              marginBottom: 15,
            }}
          >
            {message}
          </Text>
          <Text
            style={{
              fontWeight: "600",
              marginBottom: 5,
            }}
          >
            Method
          </Text>
          <Text>{request.method}</Text>
        </View>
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

export default Request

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
