import { LinearGradient } from "expo-linear-gradient"
import { StyleSheet, View } from "react-native"
import CheckIcon from "../../assets/icons/CheckIcon"
import Button from "../../components/Button"
import Text from "../../components/Text"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { navigate } from "../../utils/RootNavigation"

const Complete = () => (
  <View style={styles.container}>
    <LinearGradient
      colors={[COLORS.green.mid, COLORS.green.dark]}
      start={{
        x: 0,
        y: 0,
      }}
      end={{
        x: 1,
        y: 1,
      }}
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
      }}
    />
    <View style={styles.contentContainer}>
      <View />
      <View
        style={{
          alignItems: "center",
          maxWidth: 220,
        }}
      >
        <View
          style={{
            backgroundColor: COLORS.green.aurora,
            height: 140,
            width: 140,
            borderRadius: 9999,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CheckIcon
            color={COLORS.green.mid}
            style={{
              height: 44,
              width: 44,
            }}
          />
        </View>
        <Text
          style={{
            ...FONTS["2xl"],
            fontWeight: FONTWEIGHTS.medium,
            color: COLORS.white,
            textAlign: "center",
            marginTop: 40,
          }}
        >
          You're all done!
        </Text>
      </View>
      <Button onPress={() => navigate("Wallet", { backupDone: true })}>
        Done
      </Button>
    </View>
  </View>
)

export default Complete

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  contentContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
    justifyContent: "space-between",
  },
})
