import { useEffect, useState } from "react"
import { View, StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import QRCode from "react-native-qrcode-svg"
import * as Clipboard from "expo-clipboard"
import useWallet from "../hooks/useWallet"
import Button from "../components/Button"
import ShareIcon from "../assets/icons/ShareIcon"
import CheckIcon from "../assets/icons/CheckIcon"

const ReceiveModal = () => {
  const [didCopy, setDidCopy] = useState(false)
  const { walletAddress: address } = useWallet()

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)
      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  if (!address) return null

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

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
        icon={
          <ShareIcon style={{ width: 18, height: 18 }} color={COLORS.white} />
        }
      >
        Share
      </Button>
      <Button
        type="transparent"
        onPress={copyAddress}
        style={{ marginTop: SIZES.spacing.md }}
        icon={
          didCopy ? (
            <CheckIcon
              color={COLORS.green.auroraDark}
              style={{ width: 18, height: 18 }}
            />
          ) : null
        }
      >
        {didCopy ? "Copied" : "Copy address"}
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
