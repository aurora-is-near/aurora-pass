import React, { useCallback, useContext, useMemo, useState } from "react"
import {
  AlertButton,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import Modal from "react-native-modal"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ErrorIcon from "../icons/ErrorIcon"
import CheckIcon from "../icons/CheckIcon"
import { ALERT_MODAL_ANIMATION_DURATION } from "../utils/constants"

type AlertModalType = "error" | "success"

export interface IAlertModalContext {
  showAlertModal: (
    title: string,
    message?: string | string[],
    buttons?: AlertButton[],
    type?: AlertModalType
  ) => void
}

type AlertModalProviderProps = {
  children: React.ReactNode
}

const hideAnimation = {
  opacity: 0,
  scaleX: 0.95,
  scaleY: 0.95,
  transform: [{ translateY: 15 }],
}

const showAnimation = {
  opacity: 1,
  scaleX: 1,
  scaleY: 1,
  transform: [{ translateY: 0 }],
}

export const AlertModalContext = React.createContext<IAlertModalContext>({
  showAlertModal: () => {},
})

export const AlertModalProvider: React.FC<AlertModalProviderProps> = ({
  children,
}) => {
  const [isAlertModalVisible, setIsAlertModalVisible] = useState(false)
  const [alertModalTitle, setAlertModalTitle] = useState<string>()
  const [alertModalMessage, setAlertModalMessage] = useState<
    string | string[]
  >()

  const [alertModalButtons, setAlertModalButtons] = useState<AlertButton[]>()
  const [alertModalType, setAlertModalType] = useState<AlertModalType>("error")

  const showAlertModal = useCallback(
    async (
      title: string,
      message?: string | string[],
      buttons: AlertButton[] = [{ text: "OK" }],
      type?: AlertModalType
    ) => {
      setAlertModalTitle(title)
      setAlertModalMessage(message)
      setAlertModalButtons(buttons)
      setIsAlertModalVisible(true)
      setAlertModalType(type ?? "error")
    },
    []
  )

  const dismissAlertModal = useCallback(async () => {
    setIsAlertModalVisible(false)
  }, [])

  const ctx = useMemo(
    (): IAlertModalContext => ({
      showAlertModal,
    }),
    [showAlertModal]
  )

  const alertModalMessages = Array.isArray(alertModalMessage)
    ? alertModalMessage
    : [alertModalMessage]

  return (
    <AlertModalContext.Provider value={ctx}>
      {children}
      <Modal
        isVisible={isAlertModalVisible}
        onBackdropPress={dismissAlertModal}
        onSwipeComplete={dismissAlertModal}
        animationIn={{
          0: hideAnimation,
          1: showAnimation,
          easing: "ease-out",
        }}
        animationOut={{
          0: showAnimation,
          1: hideAnimation,
          easing: "ease-out",
        }}
        animationInTiming={ALERT_MODAL_ANIMATION_DURATION}
        animationOutTiming={ALERT_MODAL_ANIMATION_DURATION}
      >
        <View style={styles.backdrop}>
          <View style={styles.content}>
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: {
                    error: COLORS.red[300],
                    success: COLORS.green[300],
                  }[alertModalType],
                },
              ]}
            >
              {alertModalType === "error" ? (
                <ErrorIcon color="red" style={styles.icon} />
              ) : (
                <CheckIcon color="green" style={styles.icon} />
              )}
            </View>
            <View>
              <Text style={styles.title}>{alertModalTitle}</Text>
              {!!alertModalMessage && (
                <>
                  {alertModalMessages.map((msg, i) => (
                    <Text
                      key={msg}
                      style={[
                        styles.messageText,
                        { marginTop: i ? SIZES.lg : undefined },
                      ]}
                    >
                      {msg}
                    </Text>
                  ))}
                </>
              )}
            </View>
            <View style={[styles.buttonContainer, styles.fullWidth]}>
              {alertModalButtons?.map((AlertModalButton) => (
                <TouchableOpacity
                  key={AlertModalButton.text}
                  style={styles.fullWidth}
                  onPress={() => {
                    dismissAlertModal()
                    AlertModalButton.onPress?.()
                  }}
                >
                  <View
                    style={[
                      styles.button,
                      AlertModalButton.style === "destructive" &&
                        styles.buttonDestructive,
                      AlertModalButton.style === "cancel" &&
                        styles.buttonCancel,
                    ]}
                  >
                    <Text
                      style={[
                        styles.buttonText,
                        AlertModalButton.style === "destructive" &&
                          styles.buttonDestructiveText,
                        AlertModalButton.style === "cancel" &&
                          styles.buttonCancelText,
                      ]}
                    >
                      {AlertModalButton.text ?? ""}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </AlertModalContext.Provider>
  )
}

export const useAlertModal = () => {
  const context = useContext(AlertModalContext)

  if (!context) {
    throw new Error("useAlertModal must be used within AlertModalContext")
  }

  return context
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: "center",
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    zIndex: 100,
  },
  button: {
    backgroundColor: COLORS.gray[200],
    borderRadius: SIZES.lg,
    padding: SIZES.lg,
    width: "100%",
  },
  buttonCancel: {
    backgroundColor: COLORS.white,
    borderColor: "transparent",
    paddingBottom: 0,
    paddingTop: SIZES.sm,
  },
  buttonCancelText: {
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.medium,
  },
  buttonContainer: {
    marginTop: SIZES.md,
    rowGap: SIZES.md,
  },
  buttonDestructive: {
    backgroundColor: COLORS.red["600"],
    borderColor: COLORS.red["600"],
    color: COLORS.white,
  },
  buttonDestructiveText: {
    color: COLORS.white,
    fontWeight: FONTWEIGHTS.semibold,
  },
  buttonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
  },
  content: {
    alignItems: "center",
    backgroundColor: "white",
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: SIZES.md,
    justifyContent: "center",
    maxWidth: "90%",
    padding: SIZES.xl,
    rowGap: SIZES.lg,
    width: 350,
  },
  fullWidth: {
    width: "100%",
  },
  icon: {
    height: 24,
    width: 24,
  },
  iconContainer: {
    alignItems: "center",
    borderRadius: SIZES.full,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  messageText: {
    ...FONTS.md,
    color: COLORS.gray[800],
    textAlign: "center",
  },
  title: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.sm,
    textAlign: "center",
  },
})
