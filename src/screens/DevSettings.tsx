import { Platform, ScrollView, StyleSheet, View } from "react-native"
import { useCallback } from "react"
import { COLORS, SIZES } from "../constants/theme"
import { BaseContainer } from "../components/BaseContainer"
import SettingsButton from "../components/SettingsButton"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"
import { useAlertModal } from "../providers/AlertModalProvider"
import { toError } from "../utils/errors"

const DevSettings = () => {
  const {
    purchaseTransactionPack,
    initialiseUser,
    getRemainingTransactions,
    submitSupportRequest,
  } = useAuroraPassApi()

  const { showAlertModal } = useAlertModal()

  const showSuccessModal = useCallback(
    (data: Record<string, string | number>) => {
      if (!data) {
        return
      }

      showAlertModal({
        title: "Success",
        message: JSON.stringify(data, null, 2),
        buttons: [{ text: "Yay!" }],
        type: "success",
      })
    },
    [showAlertModal]
  )

  const showErrorModal = useCallback(
    (message: string) => {
      showAlertModal({
        title: "Uh oh",
        message,
        buttons: [{ text: "OK" }],
      })
    },
    [showAlertModal]
  )

  const handleRequest = useCallback(
    async (callback: Promise<Record<string, string | number>>) => {
      try {
        showSuccessModal(await callback)
      } catch (err) {
        showErrorModal(toError(err).message)
      }
    },
    [showErrorModal, showSuccessModal]
  )

  const onInitialiseUserPress = useCallback(async () => {
    handleRequest(initialiseUser())
  }, [handleRequest, initialiseUser])

  const onGetRemainingTransactionsPress = useCallback(async () => {
    handleRequest(getRemainingTransactions())
  }, [getRemainingTransactions, handleRequest])

  const onPurchaseTransactionPackPress = useCallback(async () => {
    const reciept = Platform.select({
      ios: "fake-reciept",
      android: "fake-reciept",
    })

    if (!reciept) {
      throw new Error(`Invalid platform: ${Platform.OS}`)
    }

    handleRequest(
      purchaseTransactionPack(
        {
          sku: "transactions_500",
          name: "500 Transactions",
          label: "Value Pack",
          numberOfTransactions: 50,
          price: "4.99",
          localizedPrice: "£4.99",
        },
        reciept
      )
    )
  }, [handleRequest, purchaseTransactionPack])

  const onSubmitSupportTicketPress = useCallback(async () => {
    handleRequest(
      submitSupportRequest({
        subject: "Test subject",
        body: "Test body",
      })
    )
  }, [handleRequest, submitSupportRequest])

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}
    >
      <BaseContainer style={styles.innerContainer} size="large">
        <View style={styles.buttonContainer}>
          <SettingsButton onPress={onInitialiseUserPress}>
            Initialise user
          </SettingsButton>
        </View>
        <View style={styles.buttonContainer}>
          <SettingsButton onPress={onGetRemainingTransactionsPress}>
            Get Remaining Transactions
          </SettingsButton>
        </View>
        <View style={styles.buttonContainer}>
          <SettingsButton onPress={onPurchaseTransactionPackPress}>
            Purchase transaction pack
          </SettingsButton>
        </View>
        <View style={styles.buttonContainer}>
          <SettingsButton onPress={onSubmitSupportTicketPress}>
            Submit support ticket
          </SettingsButton>
        </View>
      </BaseContainer>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  buttonContainer: {
    borderRadius: SIZES.lg,
    marginBottom: SIZES.xl,
    overflow: "hidden",
    width: "100%",
  },
  container: {
    backgroundColor: COLORS.gray[100],
    flexGrow: 1,
    paddingBottom: 60,
    paddingTop: SIZES["4xl"],
  },
  innerContainer: {
    alignItems: "center",
    flexGrow: 1,
  },
})

export default DevSettings
