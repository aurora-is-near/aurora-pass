import React, { ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { AlertButton, AlertOptions, Button, Pressable, StyleSheet, Text, View } from 'react-native';
import Modal from 'react-native-modal';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';

interface IAlertContext {
  showAlert: (
    title: string,
    message?: ReactNode,
    buttons?: AlertButton[],
    options?: AlertOptions,
  ) => void
}

type AlertProviderProps = {
  children: React.ReactNode;
}

export const AlertContext = React.createContext<IAlertContext>({
  showAlert: () => {}
});

export const AlertProvider: React.FC<AlertProviderProps> = ({
  children,
}) => {
  const [isAlertVisible, setIsAlertVisible] = useState(false)
  const [alertTitle, setAlertTitle] = useState<string>()
  const [alertMessage, setAlertMessage] = useState<ReactNode>(null)
  const [alertButtons, setAlertButtons] = useState<AlertButton[]>()
  const [alertOptions, setAlertOptions] = useState<AlertOptions>()

  const showAlert = useCallback(async (
    title: string,
    message?: ReactNode,
    buttons?: AlertButton[],
    options?: AlertOptions,
  ) => {
    setAlertTitle(title)
    setAlertMessage(message)
    setAlertButtons(buttons)
    setAlertOptions(options)
    setIsAlertVisible(true)
  }, [])

  const dismissAlert = useCallback(async () => {
    console.log('dismiss')
    setIsAlertVisible(false)
  }, [])

  const ctx = useMemo(
    (): IAlertContext => ({
      showAlert,
    }),
    [showAlert],
  );

  return (
    <AlertContext.Provider value={ctx}>
      {children}
      <Modal
        isVisible={isAlertVisible}
        onBackdropPress={dismissAlert}
        onSwipeComplete={dismissAlert}
        >
        <View style={{
          flex: 1,
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}>
          <View style={styles.content}>

            <Text style={styles.contentTitle}>{alertTitle}</Text>
            {typeof alertMessage === 'string' ? (
              <Text>
                {alertMessage}
              </Text>
            ) : alertMessage}
            {alertButtons?.map((alertButton) => (
              <Pressable
                key={alertButton.text}
                onPress={() => {
                  dismissAlert()
                  alertButton.onPress?.()
                }}
              >
                <Text style={styles.contentButton}>
                  {alertButton.text ?? ''}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext)

  if (!context) {
    throw new Error("useAlert must be used within AlertContext")
  }

  return context
}


const styles = StyleSheet.create({
  content: {
    backgroundColor: 'white',
    padding: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    width: 350,
    maxWidth: '90%',
  },
  contentTitle: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: 'center',
    marginBottom: SIZES.lg,
  },
  contentButton: {
    ...FONTS.xl,
    marginTop: SIZES.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[900],
  },
});
