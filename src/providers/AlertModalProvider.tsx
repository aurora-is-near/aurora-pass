import React, { ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { AlertButton, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';

interface IAlertModalContext {
  showAlertModal: (
    title: string,
    message?: ReactNode,
    buttons?: AlertButton[],
  ) => void
}

type AlertModalProviderProps = {
  children: React.ReactNode;
}

export const AlertModalContext = React.createContext<IAlertModalContext>({
  showAlertModal: () => {}
});

export const AlertModalProvider: React.FC<AlertModalProviderProps> = ({
  children,
}) => {
  const [isAlertModalVisible, setIsAlertModalVisible] = useState(false)
  const [AlertModalTitle, setAlertModalTitle] = useState<string>()
  const [AlertModalMessage, setAlertModalMessage] = useState<ReactNode>(null)
  const [AlertModalButtons, setAlertModalButtons] = useState<AlertButton[]>()

  const showAlertModal = useCallback(async (
    title: string,
    message?: ReactNode,
    buttons: AlertButton[] = [{ text: 'OK' }],
  ) => {
    setAlertModalTitle(title)
    setAlertModalMessage(message)
    setAlertModalButtons(buttons)
    setIsAlertModalVisible(true)
  }, [])

  const dismissAlertModal = useCallback(async () => {
    setIsAlertModalVisible(false)
  }, [])

  const ctx = useMemo(
    (): IAlertModalContext => ({
      showAlertModal,
    }),
    [showAlertModal],
  );

  return (
    <AlertModalContext.Provider value={ctx}>
      {children}
      <Modal
        isVisible={isAlertModalVisible}
        onBackdropPress={dismissAlertModal}
        onSwipeComplete={dismissAlertModal}
        >
        <View style={styles.backdrop}>
          <View style={styles.content}>
            <Text style={styles.title}>{AlertModalTitle}</Text>
            {AlertModalMessage && (
              <View style={styles.messageContainer}>
                {typeof AlertModalMessage === 'string' ? (
                  <Text style={styles.messageText}>
                    {AlertModalMessage}
                  </Text>
                ) : AlertModalMessage}
              </View>
            )}
            <View style={[styles.buttons, styles.fullWidth]}>
              {AlertModalButtons?.map((AlertModalButton) => (
                <TouchableOpacity
                  key={AlertModalButton.text}
                  style={styles.fullWidth}
                  onPress={() => {
                    dismissAlertModal()
                    AlertModalButton.onPress?.()
                  }}
                >
                  <View style={[
                    styles.button,
                    AlertModalButton.style === 'destructive' && styles.buttonDestructive,
                    AlertModalButton.style === 'cancel' && styles.buttonCancel,
                  ]}>
                    <Text style={[
                      styles.buttonText,
                      AlertModalButton.style === 'destructive' && styles.buttonDestructiveText,
                      AlertModalButton.style === 'cancel' && styles.buttonCancelText,
                    ]}>
                      {AlertModalButton.text ?? ''}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </AlertModalContext.Provider>
  );
};

export const useAlertModal = () => {
  const context = useContext(AlertModalContext)

  if (!context) {
    throw new Error("useAlertModal must be used within AlertModalContext")
  }

  return context
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  content: {
    backgroundColor: 'white',
    padding: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SIZES.lg,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    width: 350,
    maxWidth: '90%',
  },
  title: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: 'center',
    marginBottom: SIZES.lg,
  },
  messageContainer: {
    paddingVertical: SIZES.xs,
  },
  messageText: {
    ...FONTS.sm,
  },
  buttons: {
    marginTop: SIZES.xs,
  },
  fullWidth: {
    width: '100%',
  },
  button: {
    borderWidth: 1,
    borderRadius: SIZES.full,
    borderColor: COLORS.gray[900],
    marginTop: SIZES.lg,
    width: '100%',
    padding: SIZES.lg,
  },
  buttonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: 'center',
  },
  buttonDestructive: {
    borderColor: COLORS.red['600'],
    backgroundColor: COLORS.red['600'],
    color: COLORS.white,
  },
  buttonDestructiveText: {
    color: COLORS.white,
    fontWeight: FONTWEIGHTS.semibold,
  },
  buttonCancel: {
    padding: 0,
    marginTop: SIZES.xl,
    borderColor: 'transparent',
  },
  buttonCancelText: {
    fontWeight: FONTWEIGHTS.semibold,
  },
});
