import React, {
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"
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

interface IAlertModalContext {
  showAlertModal: (
    title: string,
    message?: ReactNode,
    buttons?: AlertButton[]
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
  const [AlertModalTitle, setAlertModalTitle] = useState<string>()
  const [AlertModalMessage, setAlertModalMessage] = useState<ReactNode>(null)
  const [AlertModalButtons, setAlertModalButtons] = useState<AlertButton[]>()

  const showAlertModal = useCallback(
    async (
      title: string,
      message?: ReactNode,
      buttons: AlertButton[] = [{ text: "OK" }]
    ) => {
      setAlertModalTitle(title)
      setAlertModalMessage(message)
      setAlertModalButtons(buttons)
      setIsAlertModalVisible(true)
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
        animationInTiming={200}
        animationOutTiming={200}
      >
        <View style={styles.backdrop}>
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <ErrorIcon
                color="red"
                style={{
                  height: 24,
                  width: 24,
                }}
              />
            </View>
            <View>
              <Text style={styles.title}>{AlertModalTitle}</Text>
              {AlertModalMessage && (
                <>
                  {typeof AlertModalMessage === "string" ? (
                    <Text style={styles.messageText}>{AlertModalMessage}</Text>
                  ) : (
                    AlertModalMessage
                  )}
                </>
              )}
            </View>
            <View style={[styles.buttonContainer, styles.fullWidth]}>
              {AlertModalButtons?.map((AlertModalButton) => (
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
  iconContainer: {
    alignItems: "center",
    backgroundColor: COLORS.red[300],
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
