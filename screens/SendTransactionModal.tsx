import { useState } from "react"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { View, StyleSheet, ScrollView, Text, Pressable } from "react-native"
import { navigate } from "../utils/RootNavigation"
import {
  approveEIP155Request,
  rejectEIP155Request,
} from "../utils/EIP155RequestHelperUtil"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import { midTruncate } from "../utils/helpers"
import { FONTS, COLORS, SIZES } from "../constants/theme"
import useWalletConnect from "../hooks/useWalletConnect"
import TransactionInfo from "../components/TransactionInfo"
import Icon from "../components/Icon"
import ChevronDown from "../assets/icons/ChevronDown"
import SwipeConfirm from "../components/SwipeConfirm"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransactionModal">

const SendTransactionModal = ({ route }: Props) => {
  const [showDetails, setShowDetails] = useState(false)
  const { client } = useWalletConnect()
  const { requestEvent, requestSession } = route.params

  // Ensure request and wallet are defined
  if (!requestEvent || !requestSession) {
    return (
      <View style={styles.container}>
        <Text>Missing request data</Text>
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
        padding: 20,
        justifyContent: "space-between",
        flex: 1,
      }}
    >
      <View
        style={{
          alignItems: "center",
        }}
      >
        <Icon
          style={{
            height: 54,
            width: 54,
            borderRadius: SIZES.radius.md,
          }}
          url={requestSession.peer.metadata?.icons[0]}
          iconSize={26}
        />
        <Text
          style={{
            ...FONTS.xl,
            marginTop: 20,
            maxWidth: 250,
            textAlign: "center",
          }}
        >
          Review transaction to send ETH
        </Text>
        <View
          style={{
            width: "100%",
            marginTop: 30,
            backgroundColor: COLORS.white,
            borderRadius: SIZES.radius.md,
          }}
        >
          <TransactionInfo title="Amount">{transaction.value}</TransactionInfo>
          <TransactionInfo title="Recipient">
            {midTruncate(transaction.to, 13)}
          </TransactionInfo>

          {!showDetails ? (
            <Pressable
              style={{
                padding: 18,
                flexDirection: "row",
                alignItems: "center",
              }}
              onPress={() => setShowDetails(true)}
            >
              <Text
                style={{
                  ...FONTS.md,
                }}
              >
                View details
              </Text>
              <ChevronDown
                style={{
                  marginLeft: 5,
                  marginTop: 1,
                  height: 11,
                  width: 11,
                  stroke: COLORS.black,
                }}
              />
            </Pressable>
          ) : (
            <>
              <TransactionInfo title="Gas price">
                {transaction.gasPrice}
              </TransactionInfo>
              <TransactionInfo title="Gas limit">
                {transaction.gasLimit}
              </TransactionInfo>
              <TransactionInfo title="Nonce">
                {transaction.nonce}
              </TransactionInfo>
              <TransactionInfo title="Data">{transaction.data}</TransactionInfo>
              <TransactionInfo title="Chain">
                {EIP155_CHAINS[chainId as TEIP155Chain]?.name}
              </TransactionInfo>
              <TransactionInfo title="Method">{request.method}</TransactionInfo>
            </>
          )}
        </View>
      </View>

      <View
        style={{
          alignItems: "center",
          marginTop: 40,
        }}
      >
        <SwipeConfirm prompt="Slide to send" onComplete={onApprove} />
        <Pressable
          style={{
            paddingHorizontal: 15,
            paddingVertical: 10,
            marginTop: 15,
          }}
          onPress={onReject}
        >
          <Text
            style={{
              ...FONTS.md,
            }}
          >
            Reject transaction
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}

export default SendTransactionModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
  },
})
