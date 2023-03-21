import { useEffect, useState } from "react"
import { View, StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import QRCode from "react-native-qrcode-svg"
import * as Clipboard from "expo-clipboard"
import useWallet from "../hooks/useWallet"
import Button from "../components/Button"
import ShareIcon from "../assets/icons/ShareIcon"
import CheckIcon from "../assets/icons/CheckIcon"

const SendModal = () => {
  const { walletAddress: address } = useWallet()

  if (!address) return null

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Send</Text>
    </View>
  )
}

export default SendModal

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
