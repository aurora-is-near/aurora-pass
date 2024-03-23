import { useEffect, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import QRCode from "react-native-qrcode-svg"
import * as Clipboard from "expo-clipboard"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWallet from "../../hooks/useWallet"
import Button from "../../components/Button"
import ShareIcon from "../../icons/ShareIcon"
import CheckIcon from "../../icons/CheckIcon"
import { useAnalytics } from "../../hooks/useAnalytics"
import { useShare } from "../../hooks/useShare"
import ModalScreen from "../../components/ModalScreen"
import { AURORA_PROTOCOL } from "../../utils/constants"

const COPY_ADDRESS_TEXT = "Copy address"

const ReceiveAssets = () => {
  const [didCopy, setDidCopy] = useState(false)
  const { walletAddress: address } = useWallet()
  const analytics = useAnalytics()
  const { share } = useShare()

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)

      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  if (!address) {
    return null
  }

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  const copyAddress = async () => {
    analytics.logEvent("button_click", { click_text: COPY_ADDRESS_TEXT })
    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

  const shareAddress = async () => {
    share({ url: address })
  }

  return (
    <ModalScreen>
      <View style={{ width: "100%" }}>
        <Text style={styles.heading}>Receive</Text>
        <Text style={styles.paragraph}>
          This is your unique account address.
        </Text>
        <Text style={styles.paragraph}>
          Share it with someone to receive tokens.
        </Text>
        <View style={styles.codeContainer}>
          <QRCode value={`${AURORA_PROTOCOL}${address}`} size={180} />
          <View style={styles.addressContainer}>
            <Text style={styles.paragraph}>{half1}</Text>
            <Text style={styles.paragraph}>{half2}</Text>
          </View>
        </View>
      </View>

      <View style={{ width: "100%", marginTop: "auto" }}>
        <Button
          onPress={shareAddress}
          style={{ marginTop: SIZES.xl }}
          icon={
            <ShareIcon style={{ width: 18, height: 18 }} color={COLORS.white} />
          }
        >
          Share
        </Button>
        <Button
          type="transparent"
          onPress={copyAddress}
          style={{ marginTop: SIZES.md }}
          icon={
            didCopy ? (
              <CheckIcon
                color={COLORS.auroraDark}
                style={{ width: 18, height: 18 }}
              />
            ) : null
          }
        >
          {didCopy ? "Copied" : COPY_ADDRESS_TEXT}
        </Button>
      </View>
    </ModalScreen>
  )
}

export default ReceiveAssets

const styles = StyleSheet.create({
  addressContainer: {
    marginTop: SIZES["2xl"],
  },
  codeContainer: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.xl,
    justifyContent: "center",
    marginTop: SIZES["2xl"],
    paddingBottom: SIZES["2xl"],
    paddingTop: SIZES["4xl"],
    width: "100%",
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.sm,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
  },
})
