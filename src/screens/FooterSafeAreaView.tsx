import { StyleSheet } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { ReactNode } from "react"
import { COLORS, SIZES } from "../constants/theme"

type FooterSafeAreaViewProps = {
  children: ReactNode
}

const FooterSafeAreaView = ({ children }: FooterSafeAreaViewProps) => {
  const { bottom } = useSafeAreaInsets()

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={[styles.footerSafeArea, { paddingBottom: bottom ? 0 : SIZES.xl }]}
    >
      {children}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  footerSafeArea: {
    backgroundColor: COLORS.gray[100],
  },
})

export default FooterSafeAreaView
