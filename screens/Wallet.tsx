import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../App"
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native"
import useClient from "../hooks/useClient"
import TextWithLabel from "../components/TextWithLabel"
import Spacer from "../components/Spacer"
import Button from "../components/Button"

type Props = NativeStackScreenProps<RootStackParamList, "Wallet">

const Wallet = ({ navigation }: Props) => {
  const { wallet, createWallet, deleteWallet, pairings, deletePairing } =
    useClient()

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{
          width: "100%",
        }}
      >
        <Spacer />
        {wallet === undefined && <Text>Loading...</Text>}
        {wallet === null && (
          <Button onPress={createWallet}>Create wallet</Button>
        )}
        {wallet && (
          <View
            style={{
              width: "100%",
            }}
          >
            <Button onPress={() => navigation.navigate("WalletConnect")}>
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
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "700",
                  }}
                >
                  Wallet details
                </Text>
                <TouchableOpacity onPress={deleteWallet}>
                  <Text style={{ color: "red" }}>Delete wallet</Text>
                </TouchableOpacity>
              </View>
              <TextWithLabel text={wallet.address} label="Address" />
              <TextWithLabel text={wallet.mnemonic} label="Mnemonic" />
              <TextWithLabel text={wallet.privateKey} label="Private key" />
            </View>
          </View>
        )}
        <Spacer />
        <Text
          style={{
            alignSelf: "flex-start",
            marginBottom: 10,
            fontSize: 16,
            fontWeight: "600",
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
                    style={{
                      fontSize: 12,
                      color: pairing.active ? "#14532D" : "#7F1D1D",
                      fontWeight: "600",
                    }}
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
                >
                  <Text
                    style={{ color: "white", fontSize: 12, fontWeight: "600" }}
                    onPress={() => deletePairing(pairing.topic)}
                  >
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
              <Text>{pairing.topic}</Text>
            </View>
          ))
        ) : (
          <Text
            style={{
              alignSelf: "flex-start",
            }}
          >
            No pairings yet.
          </Text>
        )}
        <Spacer />
      </ScrollView>
    </View>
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
