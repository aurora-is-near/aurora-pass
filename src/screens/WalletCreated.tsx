import { useEffect, useState } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import * as Clipboard from "expo-clipboard"
import { navigate } from "../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import useWallet from "../hooks/useWallet"
import Button from "../components/Button"
import Logo from "../components/Logo"
import CheckIcon from "../icons/CheckIcon"
import CopyIcon from "../icons/CopyIcon"
import { BaseContainer } from "../components/BaseContainer"

const WalletCreated = () => {
  const { walletAddress: address } = useWallet()
  const [didCopy, setDidCopy] = useState(false)

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)

      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  const copyAddress = async () => {
    if (!address) {
      return
    }

    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

  if (!address) {
    return null
  }

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  return (
    <View style={styles.container}>
      <View />
      <BaseContainer size="small" style={{ alignItems: "center" }}>
        <Logo />
        <Text style={styles.heading}>Wallet created!</Text>
        <Text style={styles.description}>
          Your wallet address is your public identifier. It is used to receive
          digital assets or to connect to decentralized applications.
        </Text>

        <Pressable onPress={copyAddress} style={styles.addressContainer}>
          <View>
            <Text style={styles.addressLine}>{half1}</Text>
            <Text style={styles.addressLine}>{half2}</Text>
          </View>
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              height: 22,
              width: 22,
            }}
          >
            {didCopy ? (
              <CheckIcon
                color={COLORS.gray[900]}
                style={{ width: 18, height: 18 }}
              />
            ) : (
              <CopyIcon
                color={COLORS.gray[900]}
                style={{ width: 22, height: 22 }}
              />
            )}
          </View>
        </Pressable>
      </BaseContainer>

      <View style={{ width: "100%" }}>
        <Button onPress={() => navigate("Wallet")}>Continue</Button>
        <Button
          type="transparent"
          style={{ marginTop: SIZES.sm }}
          onPress={() => navigate("Mnemonic")}
        >
          Back up Recovery Phrase
        </Button>
      </View>
    </View>
  )
}

export default WalletCreated

const styles = StyleSheet.create({
  addressContainer: {
    alignItems: "center",
    backgroundColor: COLORS.gray[200],
    borderRadius: SIZES.md,
    columnGap: SIZES.lg,
    flexDirection: "row",
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
  },
  addressLine: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
  },
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
  },
  description: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.md,
    marginTop: SIZES.xl,
    textAlign: "center",
  },
})
