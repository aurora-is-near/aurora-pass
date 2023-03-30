import { useState } from "react"
import { TextInput, View, Text, StyleSheet } from "react-native"
import { BigNumber, constants, utils } from "ethers"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import { midTruncate } from "../utils/helpers"
import { TokenInfo } from "../types/custom"

const SetApproveAmount = ({
  spender,
  amount,
  tokenAddress,
  tokenInfo,
  onSubmit,
}: {
  spender: string
  amount: BigNumber
  tokenAddress: string
  tokenInfo?: TokenInfo
  onSubmit: (amount: string) => void
}) => {
  const [approveAmount, setApproveAmount] = useState("")
  return (
    <View
      style={{
        padding: SIZES.spacing.lg,
        borderBottomColor: COLORS.gray.light,
        borderBottomWidth: 1,
      }}
    >
      <Text
        style={{
          ...FONTS.md,
          fontWeight: FONTWEIGHTS.normal,
          color: COLORS.gray.dark,
        }}
      >
        {`Spending cap for ${midTruncate(spender)}: ${
          amount.gt(constants.MaxUint256.div(2))
            ? "unlimited"
            : utils.formatUnits(amount, tokenInfo?.decimals ?? 0)
        } ${tokenInfo?.symbol ?? `${midTruncate(tokenAddress)} tokens`}`}
      </Text>
      <TextInput
        onChangeText={(value) => {
          if (value === ".") {
            setApproveAmount("0.")
          } else if (value === ",") {
            setApproveAmount("0,")
          } else {
            setApproveAmount(value.replace(/[^\d.,]/g, ""))
          }
        }}
        value={approveAmount}
        placeholder="unlimited"
        placeholderTextColor={COLORS.gray.mid}
        style={styles.approveText}
        keyboardType="numeric"
      />
      <Button
        onPress={() => onSubmit(approveAmount)}
        size="sm"
        fontSize="md"
        type="secondary"
        disabled={false}
      >
        Set spendable amount
      </Button>
    </View>
  )
}

export default SetApproveAmount
const styles = StyleSheet.create({
  approveText: {
    flex: 1,
    ...FONTS["2xl"],
    paddingRight: SIZES.spacing.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
    marginVertical: SIZES.spacing.md,
  },
})
