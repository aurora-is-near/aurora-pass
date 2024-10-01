import { Text, View } from "react-native"
import { BigNumber, utils } from "ethers"
import { Controller, useForm } from "react-hook-form"
import { midTruncate } from "../utils/helpers"
import { TokenInfo } from "../types/custom"
import TextInput from "./TextInput"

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
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      amount: utils.formatUnits(amount, tokenInfo?.decimals ?? 0),
    },
  })

  return (
    <View className="gap-y-2.5">
      <Text className="text-sm leading-none font-sans-medium text-slate-500">
        Set new spending cap for {midTruncate(spender)}
      </Text>

      <Controller
        control={control}
        name="amount"
        rules={{
          required: true,
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <View className="relative w-full">
            <TextInput
              label="New spending cap"
              keyboardType="numeric"
              className={tokenInfo?.symbol ? "pr-14" : "pr-32"}
              error={errors?.amount?.message}
              onBlur={onBlur}
              onChangeText={(value) => {
                if (value === ".") {
                  value = "0."
                } else if (value === ",") {
                  value = "0,"
                } else {
                  value = value.replace(/[^\d.,]/g, "")
                }

                onChange(value)
                onSubmit(value)
              }}
              value={value}
            />
            <Text className="absolute text-xs font-sans-medium right-3 top-8 text-slate-500">
              {tokenInfo?.symbol ?? `${midTruncate(tokenAddress)} tokens`}
            </Text>
          </View>
        )}
      />
    </View>
  )
}

export default SetApproveAmount
