import { View, StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import QRCode from "react-native-qrcode-svg"
import useWallet from "../hooks/useWallet"
import Button from "../components/Button"
import ShareIcon from "../assets/icons/ShareIcon"

const ReceiveModal = () => {
  const { walletAddress: address } = useWallet()

  if (!address) return null

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Receive</Text>
      <Text style={styles.paragraph}>This is your unique account address.</Text>
      <Text style={styles.paragraph}>
        Share it with someone to receive tokens.
      </Text>
      <View style={styles.codeContainer}>
        <QRCode value={address} size={220} />
        <View style={styles.addressContainer}>
          <Text style={styles.paragraph}>{half1}</Text>
          <Text style={styles.paragraph}>{half2}</Text>
        </View>
      </View>
      <Button
        onPress={() => console.log("share")}
        style={{ marginTop: SIZES.spacing.xl }}
        icon={<ShareIcon color={COLORS.white} />}
      >
        Share
      </Button>
      <Button
        type="transparent"
        onPress={() => console.log("copy")}
        style={{ marginTop: SIZES.spacing.md }}
      >
        Copy address
      </Button>
    </View>
  )
}

export default ReceiveModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 25,
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    marginBottom: SIZES.spacing.xs,
  },
  paragraph: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    color: COLORS.gray.text,
  },
  codeContainer: {
    backgroundColor: COLORS.white,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: SIZES.radius.xl,
    paddingTop: 60,
    paddingBottom: 40,
    marginTop: 40,
  },
  addressContainer: {
    marginTop: 40,
  },
})
