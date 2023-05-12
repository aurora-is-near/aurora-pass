/* eslint-disable no-console */
import crashlytics from '@react-native-firebase/crashlytics';
import { User } from '@supabase/supabase-js';
import { toError } from './utils/errors';

const logger = {
  setUser: async (user: User) => {
    await crashlytics().setUserId(String(user.id));
  },

  clearUser: async () => {
    await crashlytics().setUserId('');
  },

  error: (err: unknown) => {
    const error = toError(err);

    // Setting the `jsErrorName` as the second argument gives us clearer
    // feedback in the Crashalytics dashboard.
    const jsErrorName = error.message;

    crashlytics().recordError(error, jsErrorName);

    console.error(error);
  },

  warn: (message: string) => {
    if (__DEV__) {
      console.warn(message);
    }

    crashlytics().log(message);
  },

  log: (message: string) => {
    if (__DEV__) {
      console.log(message);
    }

    crashlytics().log(message);
  },

  debug: (message: string) => {
    if (__DEV__) {
      console.debug(message);
    }

    crashlytics().log(message);
  },

  setAttribute: async (name: string, attribute: string) => {
    if (__DEV__) {
      return;
    }

    await crashlytics().setAttribute(name, attribute);
  },

  setAttributes: async (attributes: Record<string, string>) => {
    if (__DEV__) {
      return;
    }

    await crashlytics().setAttributes(attributes);
  },
};

export { logger };
