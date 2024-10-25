import React, { useCallback, useContext, useMemo, useState } from "react"
import { Text, View } from "react-native"
import Modal from "react-native-modal"
import clsx from "clsx"
import useTheme from "../hooks/useTheme"
import ErrorIcon from "../icons/ErrorIcon"
import CheckIcon from "../icons/CheckIcon"
import { ALERT_MODAL_ANIMATION_DURATION } from "../utils/constants"
import Button from "../components/Button"

type AlertModalType = "error" | "success"

type AlertModalButton = {
  text: string
  onPress?: () => void
  style?: "primary" | "destructive" | "cancel"
}

type AlertModalProps = {
  title: string
  message?: string | string[]
  buttons?: AlertModalButton[]
  type?: AlertModalType
}

export interface IAlertModalContext {
  showAlertModal: (props: AlertModalProps) => void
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
  const { colors } = useTheme()
  const [isAlertModalVisible, setIsAlertModalVisible] = useState(false)
  const [alertModalTitle, setAlertModalTitle] = useState<string>()
  const [alertModalMessage, setAlertModalMessage] = useState<
    string | string[]
  >()

  const [alertModalButtons, setAlertModalButtons] =
    useState<AlertModalButton[]>()
  const [alertModalType, setAlertModalType] = useState<AlertModalType>("error")

  const showAlertModal = useCallback(
    async ({
      title,
      message,
      buttons = [{ text: "OK" }],
      type = "error",
    }: AlertModalProps) => {
      setAlertModalTitle(title)
      setAlertModalMessage(message)
      setAlertModalButtons(buttons)
      setIsAlertModalVisible(true)
      setAlertModalType(type)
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
        <View className="z-50 items-center justify-center flex-1">
          <View className="relative items-center justify-center w-full p-4 bg-white border border-slate-100 rounded-xl max-w-96">
            <View
              className={clsx(
                "items-center justify-center w-10 h-10 rounded-full",
                {
                  "bg-rose-100": alertModalType === "error",
                  "bg-green-100": alertModalType === "success",
                }
              )}
            >
              {alertModalType === "error" ? (
                <ErrorIcon color={colors.rose[600]} height={20} width={20} />
              ) : (
                <CheckIcon color={colors.green[600]} height={16} width={16} />
              )}
            </View>
            <View>
              <Text className="mt-3 text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
                {alertModalTitle}
              </Text>

              {!!alertModalMessage && (
                <>
                  {alertModalMessages.map((msg, i) => (
                    <Text
                      key={msg}
                      className={clsx(
                        "mt-2 text-sm leading-5 text-center text-slate-500 font-sans",
                        {
                          "mt-1.5": i > 0,
                        }
                      )}
                    >
                      {msg}
                    </Text>
                  ))}
                </>
              )}
            </View>
            <View className="w-full gap-2.5 mt-4">
              {alertModalButtons?.map((button) => (
                <Button
                  key={button.text}
                  type={button.style === "cancel" ? "outline" : button.style}
                  onPress={() => {
                    dismissAlertModal()
                    button.onPress?.()
                  }}
                  className="w-full"
                >
                  {button.text ?? ""}
                </Button>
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
