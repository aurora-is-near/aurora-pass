import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { View, StyleSheet, ScrollView } from "react-native"
import { navigate } from "../utils/RootNavigation"
import {
  approveEIP155Request,
  rejectEIP155Request,
} from "../utils/EIP155RequestHelperUtil"
import useWalletConnect from "../hooks/useWalletConnect"
import { SvgUri } from "react-native-svg"
import Text from "../components/Text"
import Spacer from "../components/Spacer"
import Button from "../components/Button"
import { Fragment } from "react"
import { capitalizeFirstLetter } from "../utils/helpers"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransactionModal">

const SendTransactionModal = ({ route }: Props) => {
  const { client } = useWalletConnect()
  const { requestEvent, requestSession } = route.params

  // Ensure request and wallet are defined
  if (!requestEvent || !requestSession) {
    return (
      <View style={styles.container}>
        <Text color="secondary" size="sm">
          Missing request data
        </Text>
      </View>
    )
  }

  // Get required request data
  const { topic, params } = requestEvent
  const { request, chainId } = params
  const transaction = request.params[0]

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
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        alignItems: "center",
        padding: 20,
      }}
    >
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
        {requestSession.peer.metadata?.icons[0] && (
          <SvgUri
            width="45"
            height="45"
            uri={requestSession.peer.metadata?.icons[0]}
          />
        )}
      </View>
      <Text
        style={{
          marginBottom: 5,
          marginTop: 26,
        }}
        size="lg"
        weight="700"
      >
        {requestSession.peer.metadata.name}
      </Text>
      <Text color="secondary" size="sm">
        {requestSession.peer.metadata.url}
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
          Send / Sign transaction
        </Text>

        {Object.keys(transaction).map((key) => (
          <Fragment key={key}>
            <Text color="secondary" weight="700" style={{ marginTop: 15 }}>
              {capitalizeFirstLetter(key)}
            </Text>
            <Text size="sm" style={{ marginTop: 3 }}>
              {transaction[key]}
            </Text>
          </Fragment>
        ))}

        <Text color="secondary" weight="700" style={{ marginTop: 15 }}>
          Chain(s)
        </Text>
        <Text size="sm" style={{ marginTop: 3 }}>
          {EIP155_CHAINS[chainId as TEIP155Chain]?.name}
        </Text>

        <Text color="secondary" weight="700" style={{ marginTop: 15 }}>
          Method
        </Text>
        <Text size="sm" style={{ marginTop: 3 }}>
          {request.method}
        </Text>
      </View>

      <Spacer />
      <Spacer />
      <Button onPress={onApprove}>Approve</Button>
      <Spacer />
      <Button onPress={onReject} style="transparent">
        Reject
      </Button>
    </ScrollView>
  )
}

export default SendTransactionModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
})
