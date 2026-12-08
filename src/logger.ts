/* eslint-disable no-console */
import {
  getCrashlytics,
  log,
  recordError,
  setAttribute,
  setAttributes,
  setUserId,
} from "@react-native-firebase/crashlytics"
import { toError } from "./utils/errors"

const logger = {
  setUserId: async (userId: string) => {
    await setUserId(getCrashlytics(), userId)
  },

  error: (err: unknown) => {
    const error = toError(err)

    // Setting the `jsErrorName` as the second argument gives us clearer
    // feedback in the Crashalytics dashboard.
    const jsErrorName = error.message

    recordError(getCrashlytics(), error, jsErrorName)

    console.error(error)
  },

  warn: (message: string) => {
    if (__DEV__) {
      console.warn(message)
    }

    log(getCrashlytics(), message)
  },

  log: (message: string) => {
    if (__DEV__) {
      console.log(message)
    }

    log(getCrashlytics(), message)
  },

  debug: (message: string) => {
    if (__DEV__) {
      console.debug(message)
    }

    log(getCrashlytics(), message)
  },

  setAttribute: async (name: string, attribute: string) => {
    if (__DEV__) {
      return
    }

    await setAttribute(getCrashlytics(), name, attribute)
  },

  setAttributes: async (attributes: Record<string, string>) => {
    if (__DEV__) {
      return
    }

    await setAttributes(getCrashlytics(), attributes)
  },
}

export { logger }
