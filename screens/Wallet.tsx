import { StyleSheet, View, TouchableOpacity, ScrollView } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import useWalletConnect from "../hooks/useWalletConnect"
import TextWithLabel from "../components/TextWithLabel"
import Spacer from "../components/Spacer"
import Button from "../components/Button"
import Text from "../components/Text"
import useWallet from "../hooks/useWallet"

const Wallet = () => {
  const { wallet, createWallet, deleteWallet } = useWallet()
  const { pairings, deletePairing } = useWalletConnect()

  const handleCreateWallet = async () => {
    await createWallet()
    navigate("WalletCreated")
  }

  if (!wallet) {
    return (
      <SafeAreaView style={styles.container}>
        <Spacer />
        <Text size="lg">No wallet found.</Text>
        <Spacer />
        <Button onPress={handleCreateWallet}>Create wallet</Button>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{
          width: "100%",
        }}
      >
        <Spacer />
        <View
          style={{
            width: "100%",
          }}
        >
          <Button
            onPress={() => navigate("Connection", { screen: "WalletConnect" })}
          >
            WalletConnect
          </Button>
          <Spacer />
          <View
            style={{
              borderWidth: 1,
              padding: 10,
              borderColor: "lightgray",
              borderRadius: 5,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text weight="700">Wallet details</Text>
              <TouchableOpacity onPress={deleteWallet}>
                <Text color="destructive" size="sm">
                  Delete wallet
                </Text>
              </TouchableOpacity>
            </View>
            <TextWithLabel text={wallet.address} label="Address" />
            <TextWithLabel text={wallet.mnemonic} label="Mnemonic" />
            <TextWithLabel text={wallet.privateKey} label="Private key" />
          </View>
        </View>
        <Spacer />
        <Button style="secondary" onPress={() => navigate("Mnemonic")}>
          Back up Recovery Phrase
        </Button>
        <Spacer />
        <Text
          style={{
            marginBottom: 10,
            alignSelf: "flex-start",
          }}
        >
          Pairings
        </Text>
        {pairings.length > 0 ? (
          pairings.map((pairing) => (
            <View
              key={pairing.topic}
              style={{
                padding: 10,
                borderRadius: 5,
                marginBottom: 5,
                borderWidth: 1,
                borderColor: "lightgray",
                width: "100%",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 5,
                    backgroundColor: pairing.active ? "#86EFAC" : "#FCA5A5",
                  }}
                >
                  <Text
                    size="sm"
                    weight="600"
                    color={pairing.active ? "success" : "destructive"}
                  >
                    {pairing.active ? "Active" : "Inactive"}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 5,
                    backgroundColor: "#7F1D1D",
                  }}
                  onPress={() => deletePairing(pairing.topic)}
                >
                  <Text color="reversed" size="sm" weight="600">
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
              <Text>{pairing.topic}</Text>
            </View>
          ))
        ) : (
          <Text
            color="secondary"
            size="sm"
            style={{
              alignSelf: "flex-start",
            }}
          >
            No pairings yet.
          </Text>
        )}
        <Spacer />
      </ScrollView>
    </SafeAreaView>
  )
}

export default Wallet

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    paddingHorizontal: 10,
  },
})
