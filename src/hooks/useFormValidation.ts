import { useCallback, useState } from "react"
import * as Yup from "yup"
import { validateSchema } from "../utils/validation"

export const useFormValidation = <T extends Yup.AnyObject>(
  validationSchema: Yup.ObjectSchema<T>
) => {
  const [formErrors, setFormErrors] = useState<{ [x: string]: string }>({})

  const resetFormErrors = useCallback(() => {
    setFormErrors({})
  }, [])

  const isFormValid = useCallback(
    async (value: object): Promise<boolean> => {
      const errors = await validateSchema(validationSchema, value)

      if (Object.keys(errors).length) {
        setFormErrors(errors)

        return false
      } else {
        resetFormErrors()
      }

      return true
    },
    [resetFormErrors, validationSchema]
  )

  return { formErrors, isFormValid, resetFormErrors }
}
