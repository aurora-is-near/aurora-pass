import React, {
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"
import { StyleSheet } from "react-native"
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { COLORS } from "../constants/theme"
import ButtonNew, { ButtonType } from "../components/ButtonNew"
import Container from "../components/Container"

type BottomSheetButton = {
  text: string
  onPress?: () => void
  type?: ButtonType
}

type BottomSheetProps = {
  content: ReactNode
  buttons?: BottomSheetButton[]
}

export interface IBottomSheetContext {
  showBottomSheet: (props: BottomSheetProps) => void
  hideBottomSheet: () => void
}

type BottomSheetProviderProps = {
  children: React.ReactNode
}

export const BottomSheetContext = React.createContext<IBottomSheetContext>({
  showBottomSheet: () => {},
  hideBottomSheet: () => {},
})

export const BottomSheetProvider: React.FC<BottomSheetProviderProps> = ({
  children,
}) => {
  const [content, setContent] = useState<ReactNode>()
  const [buttons, setButtons] = useState<BottomSheetButton[]>()
  const { bottom } = useSafeAreaInsets()
  const bottomSheetRef = useRef<BottomSheet>(null)

  const showBottomSheet = useCallback(
    ({ content, buttons }: BottomSheetProps) => {
      setContent(content)
      setButtons(buttons)
      bottomSheetRef.current?.expand()
    },
    []
  )

  const hideBottomSheet = useCallback(() => bottomSheetRef.current?.close(), [])

  const ctx = useMemo(
    (): IBottomSheetContext => ({
      showBottomSheet,
      hideBottomSheet,
    }),
    [showBottomSheet, hideBottomSheet]
  )

  return (
    <BottomSheetContext.Provider value={ctx}>
      {children}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        enableDynamicSizing
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.7}
            style={[
              { backgroundColor: COLORS.slate[900] },
              StyleSheet.absoluteFillObject,
            ]}
          />
        )}
      >
        <BottomSheetView
          className="flex-none min-h-24"
          style={{
            paddingBottom: bottom,
          }}
        >
          <Container className="items-center pt-2 pb-6">{content}</Container>
          <Container className="border-t border-slate-300 pt-3 gap-2.5 flex-row">
            {buttons?.map((button) => (
              <ButtonNew
                key={button.text}
                className="flex-1"
                type={button.type}
                onPress={() => button.onPress?.()}
              >
                {button.text}
              </ButtonNew>
            ))}
          </Container>
        </BottomSheetView>
      </BottomSheet>
    </BottomSheetContext.Provider>
  )
}

export const useBottomSheet = () => {
  const context = useContext(BottomSheetContext)

  if (!context) {
    throw new Error("useBottomSheet must be used within BottomSheetContext")
  }

  return context
}
