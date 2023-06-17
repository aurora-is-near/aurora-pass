import { ScrollView, StyleSheet, View } from "react-native"
import { COLORS, SIZES } from "../constants/theme"
import { BaseContainer } from "../components/BaseContainer";
import { SettingsButton } from "../components/SettingsButton";
import { useAuroraPassApi } from "../hooks/useAuroraPassApi";
import { useCallback } from "react";
import { useAlertModal } from "../providers/AlertModalProvider";

const DevSettings = () => {
  const { purchaseTransactionPack } = useAuroraPassApi()
  const { showAlertModal } = useAlertModal()

  const onPurchaseTransactionPackPress = useCallback(async () => {
    const data = await purchaseTransactionPack('transactions_500')

    showAlertModal('Success', data.message, [{ text: 'Yay!' }])
  }, [])

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}
    >
      <BaseContainer style={styles.innerContainer} size="large">
        <View style={[styles.buttonContainer]}>
          <SettingsButton onPress={onPurchaseTransactionPackPress}>
            Purchase transaction pack
          </SettingsButton>
        </View>
      </BaseContainer>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.gray[100],
    paddingTop: SIZES["4xl"],
    paddingBottom: 60,
  },
  innerContainer: {
    flexGrow: 1,
    alignItems: "center",
  },
  buttonContainer: {
    borderRadius: SIZES.lg,
    overflow: "hidden",
    width: "100%",
  },
})

export default DevSettings
