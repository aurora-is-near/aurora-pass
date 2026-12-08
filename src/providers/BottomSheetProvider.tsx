import React, {
  cloneElement,
  createContext,
  ReactElement,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"
import { StyleSheet, Text } from "react-native"
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import clsx from "clsx"
import Container from "../components/Container"
import useTheme from "../hooks/useTheme"

type BottomSheetButton = ReactElement<{
  className?: string
  children?: ReactNode
}>

type BottomSheetProps = {
  content: ReactNode
  buttons?: BottomSheetButton[]
}

export interface IBottomSheetContext {
  showBottomSheet: (props: BottomSheetProps) => void
  hideBottomSheet: () => void
}

type BottomSheetProviderProps = {
  children: ReactNode
}

type BottomSheetTextProps = {
  children: ReactNode
  className?: string
}

export const BottomSheetHeading = ({
  children,
  size = "md",
  className,
}: BottomSheetTextProps & {
  size?: "md" | "lg"
}) => (
  <Text
    className={clsx(
      "tracking-tighter text-center font-sans-bold text-slate-900",
      {
        "text-xl leading-6": size === "md",
        "text-2xl leading-7": size === "lg",
      },
      className
    )}
  >
    {children}
  </Text>
)

export const BottomSheetText = ({
  children,
  className,
}: BottomSheetTextProps) => (
  <Text
    className={clsx(
      "font-sans text-sm text-center text-slate-500 max-w-72",
      className
    )}
  >
    {children}
  </Text>
)

const BottomSheetContext = createContext<IBottomSheetContext>({
  showBottomSheet: () => {},
  hideBottomSheet: () => {},
})

export const BottomSheetProvider: React.FC<BottomSheetProviderProps> = ({
  children,
}) => {
  const { colors } = useTheme()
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
        enablePanDownToClose
        onClose={() => {
          setContent(undefined)
          setButtons(undefined)
        }}
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.7}
            style={[
              { backgroundColor: colors.slate[900] },
              StyleSheet.absoluteFill,
            ]}
          />
        )}
      >
        {/* We conditionally render the entire content of the bottom sheet as
          otherwise it opens on app mount on an iPad. */}
        {content && (
          <BottomSheetView
            className="flex-none min-h-24"
            style={{
              paddingBottom: bottom,
            }}
          >
            <Container className="items-center pt-2.5 pb-5">
              {content}
            </Container>
            {buttons?.length ? (
              <Container className="border-t border-slate-300 py-3 gap-2.5 flex-row">
                {buttons.map((button) => {
                  const buttonWithClassName = cloneElement(button, {
                    className: `${button.props.className} flex-grow`,
                    key: String(button.props.children),
                  })

                  return buttonWithClassName
                })}
              </Container>
            ) : null}
          </BottomSheetView>
        )}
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
