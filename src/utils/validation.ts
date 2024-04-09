import * as Yup from "yup"

export const isValidUri = (uri?: string): boolean => {
  if (!uri) {
    return false
  }

  let url: URL

  try {
    url = new URL(uri)
  } catch {
    return false
  }

  return url.pathname.endsWith("@2") && url.searchParams.has("relay-protocol")
}

export const isValidEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email)

export const isValidationError = (
  maybeValidationError: unknown
): maybeValidationError is Yup.ValidationError =>
  !!maybeValidationError &&
  typeof maybeValidationError === "object" &&
  "name" in maybeValidationError &&
  maybeValidationError.name === "ValidationError"

export const validateSchema = async <T extends Yup.AnyObject>(
  schema: Yup.ObjectSchema<T>,
  value: object
) => {
  const errors: { [x: string]: string } = {}

  try {
    await schema.validate(value, { abortEarly: false })
  } catch (err) {
    if (!isValidationError(err)) {
      throw err
    }

    return err.inner.reduce((acc, errInner) => {
      if (!errInner.path) {
        return acc
      }

      return {
        ...acc,
        [errInner.path]: errInner.errors[0],
      }
    }, errors)
  }

  return errors
}
