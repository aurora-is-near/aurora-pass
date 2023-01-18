import { ReactNode } from "react"
import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import ArrowUp from "../../assets/icons/ArrowUp"
import ArrowDown from "../../assets/icons/ArrowDown"
import SwapIcon from "../../assets/icons/Swap"

const ActionButton = ({
  children,
  style,
  ...rest
}: {
  children: ReactNode
  [rest: string]: any
}) => (
  <Pressable
    style={{
      flex: 1,
      backgroundColor: COLORS.gray.mid,
      borderRadius: SIZES.radius.sm,
      paddingHorizontal: 15,
      paddingVertical: 7,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      ...style,
    }}
    {...rest}
  >
    {children}
  </Pressable>
)

const Actions = () => (
  <View
    style={{
      marginTop: 14,
      paddingHorizontal: SIZES.spacing.lg,
      flexDirection: "row",
      justifyContent: "space-between",
    }}
  >
    <ActionButton onPress={() => console.log("send")}>
      <ArrowUp
        color={COLORS.green.dark}
        style={{
          height: 12,
          width: 10,
        }}
      />
      <Text
        style={{
          ...FONTS.md,
          marginLeft: 10,
          color: COLORS.green.dark,
        }}
      >
        Send
      </Text>
    </ActionButton>
    <ActionButton
      onPress={() => console.log("receive")}
      style={{
        marginHorizontal: 10,
      }}
    >
      <ArrowDown
        color={COLORS.green.dark}
        style={{
          height: 12,
          width: 10,
        }}
      />
      <Text
        style={{
          ...FONTS.md,
          marginLeft: 10,
          color: COLORS.green.dark,
        }}
      >
        Receive
      </Text>
    </ActionButton>
    <ActionButton onPress={() => console.log("swap")}>
      <SwapIcon
        color={COLORS.green.dark}
        style={{
          height: 12,
          width: 16,
        }}
      />
      <Text
        style={{
          ...FONTS.md,
          marginLeft: 10,
          color: COLORS.green.dark,
        }}
      >
        Swap
      </Text>
    </ActionButton>
  </View>
)

export default Actions
