import { Pressable, StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import ArrowUp from "../../assets/icons/ArrowUp"
import ArrowDown from "../../assets/icons/ArrowDown"
import SwapIcon from "../../assets/icons/Swap"
import useBalances from "../../hooks/useBalances"
import Button from "../Button"
import XIcon from "../../assets/icons/XIcon"
import { navigate } from "../../utils/RootNavigation"

const Actions = () => {
  const { totalPortfolioValue } = useBalances()
  const noTokens = totalPortfolioValue === 0

  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <Button
          onPress={() => console.log("receive")}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1 }}
          icon={
            <ArrowDown
              color={COLORS.green.dark}
              style={{
                height: 12,
                width: 10,
              }}
            />
          }
        >
          Receive
        </Button>
        <Button
          onPress={() => console.log("send")}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1, marginHorizontal: 10 }}
          disabled={noTokens}
          icon={
            <ArrowUp
              color={COLORS.green.dark}
              style={{
                height: 12,
                width: 10,
              }}
            />
          }
        >
          Send
        </Button>
        <Button
          onPress={() => console.log("swap")}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1 }}
          disabled={noTokens}
          icon={
            <SwapIcon
              color={COLORS.green.dark}
              style={{
                height: 12,
                width: 16,
              }}
            />
          }
        >
          Swap
        </Button>
      </View>
      <View
        style={{
          position: "relative",
          borderRadius: SIZES.radius.sm,
          padding: SIZES.spacing.lg,
          marginTop: SIZES.spacing.md,
          backgroundColor: "#FFE2A1",
        }}
      >
        <Pressable
          onPress={() => console.log("close")}
          style={{
            position: "absolute",
            justifyContent: "center",
            alignItems: "center",
            padding: 8,
            top: 4,
            right: 4,
          }}
        >
          <View
            style={{
              height: 11,
              width: 11,
            }}
          >
            <XIcon color={COLORS.black} />
          </View>
        </Pressable>
        <Text
          style={{
            ...FONTS.md,
          }}
        >
          Backup your wallet
        </Text>
        <Text
          style={{
            ...FONTS.sm,
            marginTop: SIZES.spacing.xs,
            color: "#62563D",
          }}
        >
          Record your recovery phrase so you can restore your wallet in the
          future.
        </Text>
        <View
          style={{
            marginTop: 10,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Button
            type="black"
            size="sm"
            fontSize="sm"
            onPress={() => navigate("Mnemonic")}
          >
            Backup now
          </Button>
          <Button
            type="secondary"
            size="sm"
            fontSize="sm"
            style={{ backgroundColor: "#D6C695", marginLeft: 10 }}
            onPress={() => console.log("learn more")}
          >
            Learn more
          </Button>
        </View>
      </View>
    </View>
  )
}

export default Actions

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.spacing.lg,
    marginTop: 14,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: 15,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    ...FONTS.md,
    marginLeft: 10,
    color: COLORS.green.dark,
  },
})
