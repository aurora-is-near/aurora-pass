import { Alert, Platform, ScrollView, View } from "react-native"
import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import SettingsButton from "../components/SettingsButton"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"
import { useAlertModal } from "../providers/AlertModalProvider"
import { toError } from "../utils/errors"
import Container from "../components/Container"
import {
  NOTIFICATIONS_LAST_ASKED,
  RECEIVE_ASSETS_INTRO_SHOWN,
  SEND_ASSETS_INTRO_SHOWN,
  TURBO_PROMO_BANNER_DISMISSED,
} from "../utils/constants"
import { deleteTransactions } from "../utils/localTransactions"
import useWallet from "../hooks/useWallet"

const DevSettings = () => {
  const {
    purchaseTransactionPack,
    initialiseUser,
    getRemainingTransactions,
    submitSupportRequest,
  } = useAuroraPassApi()
  const { deleteWallet } = useWallet()
  const { showAlertModal } = useAlertModal()

  const showSuccessModal = useCallback(
    (data: Record<string, string | number> | string) => {
      if (!data) {
        return
      }

      showAlertModal({
        title: "Success",
        message:
          typeof data === "object" ? JSON.stringify(data, null, 2) : data,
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
    async (callback: Promise<Record<string, string | number> | string>) => {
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
    Alert.alert(
      "Submit support ticket",
      "This will start a conversation with the support team in HelpScount. Are you sure you want to continue?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Submit",
          onPress: () => {
            handleRequest(
              submitSupportRequest({
                subject: "Test subject",
                body: "Test body",
              })
            )
          },
        },
      ]
    )
  }, [handleRequest, submitSupportRequest])

  const onDeleteWallet = useCallback(async () => {
    const handleDeleteWallet = async () => {
      await deleteWallet()
      return { message: "Wallet deleted successfully." }
    }

    handleRequest(handleDeleteWallet())
  }, [handleRequest, deleteWallet])

  const clearAsyncStorage = async () => {
    await AsyncStorage.multiRemove([
      SEND_ASSETS_INTRO_SHOWN,
      RECEIVE_ASSETS_INTRO_SHOWN,
      NOTIFICATIONS_LAST_ASKED,
      TURBO_PROMO_BANNER_DISMISSED,
    ])

    return "Onboarding state reset successfully"
  }

  const onResetOnboardingState = useCallback(async () => {
    handleRequest(clearAsyncStorage())
  }, [handleRequest])

  const handleDeleteTransactions = async () => {
    await deleteTransactions()
    return { message: "Transaction history deleted" }
  }

  const onDeleteTransactions = useCallback(async () => {
    handleRequest(handleDeleteTransactions())
  }, [handleRequest])

  return (
    <ScrollView
      className="bg-slate-50"
      contentContainerClassName="flex-grow pt-4"
      alwaysBounceVertical={false}
    >
      <Container>
        <View
          className="bg-white shadow-light rounded-xl"
          style={{
            elevation: 10,
          }}
        >
          <View className="overflow-hidden rounded-xl">
            <SettingsButton onPress={onInitialiseUserPress} showBorder>
              Initialise user
            </SettingsButton>
            <SettingsButton
              onPress={onGetRemainingTransactionsPress}
              showBorder
            >
              Get remaining transactions
            </SettingsButton>
            <SettingsButton onPress={onPurchaseTransactionPackPress} showBorder>
              Purchase transaction pack
            </SettingsButton>
            <SettingsButton onPress={onSubmitSupportTicketPress} showBorder>
              Submit support ticket
            </SettingsButton>
            <SettingsButton onPress={onResetOnboardingState} showBorder>
              Reset onboarding state
            </SettingsButton>
            <SettingsButton onPress={onDeleteWallet} showBorder>
              Delete wallet
            </SettingsButton>
            <SettingsButton onPress={onDeleteTransactions}>
              Clear transaction history
            </SettingsButton>
          </View>
        </View>
      </Container>
    </ScrollView>
  )
}

export default DevSettings
