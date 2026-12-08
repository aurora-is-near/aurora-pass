import React, { useCallback, useMemo, useState } from "react"
import { Modal, Pressable, Text, View } from "react-native"
import clsx from "clsx"
import useTheme from "../hooks/useTheme"
import ErrorIcon from "../icons/ErrorIcon"
import CheckIcon from "../icons/CheckIcon"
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
        visible={isAlertModalVisible}
        onRequestClose={dismissAlertModal}
        animationType="fade"
        transparent
        statusBarTranslucent
        navigationBarTranslucent
      >
        <Pressable
          accessible={false}
          onPress={dismissAlertModal}
          className="absolute top-0 bottom-0 left-0 right-0 bg-black/70"
        />
        <View
          pointerEvents="box-none"
          className="z-50 items-center justify-center flex-1 px-5"
        >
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
                <ErrorIcon color={colors.rose[600]} size={20} />
              ) : (
                <CheckIcon color={colors.green[600]} size={16} />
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
