import { View } from "react-native"
import { BigNumber, constants, utils } from "ethers"
import { Controller, useForm } from "react-hook-form"
import { midTruncate } from "../utils/helpers"
import { TokenInfo } from "../types/custom"
import ButtonNew from "./ButtonNew"
import TextInputNew from "./TextInputNew"
import TransactionInfo from "./TransactionInfo"

type FormData = {
  amount: string
}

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
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const submit = handleSubmit(async ({ amount }) => {
    onSubmit(amount)
  })

  return (
    <View className="gap-y-2.5 items-start">
      <TransactionInfo
        title={`Current spending cap for ${midTruncate(spender)}`}
        direction="column"
      >
        {`${
          amount.gt(constants.MaxUint256.div(2))
            ? "unlimited"
            : utils.formatUnits(amount, tokenInfo?.decimals ?? 0)
        } ${tokenInfo?.symbol ?? `${midTruncate(tokenAddress)} tokens`}`}
      </TransactionInfo>

      <Controller
        control={control}
        name="amount"
        rules={{
          required: true,
          validate: {
            positive: (value) => {
              value = value.replace(",", ".")
              const bigNumAmount = utils.parseUnits(value)
              return bigNumAmount.gt(0) || "Enter a valid amount"
            },
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInputNew
            label="New spending cap"
            keyboardType="numeric"
            error={errors?.amount?.message}
            onBlur={onBlur}
            onChangeText={(value) => {
              if (value === ".") {
                onChange("0.")
              } else if (value === ",") {
                onChange("0,")
              } else {
                onChange(value.replace(/[^\d.,]/g, ""))
              }
            }}
            value={value}
          />
        )}
      />

      <ButtonNew loading={isSubmitting} onPress={submit} size="sm" type="dark">
        Set new spending cap
      </ButtonNew>
    </View>
  )
}

export default SetApproveAmount
