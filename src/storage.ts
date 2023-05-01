import {
  SecureStoreOptions,
  deleteItemAsync,
  getItemAsync,
  setItemAsync,
} from "expo-secure-store"
import { useSession } from "./providers/Session/SessionProvider";

export const useSecureStorage = () => {
  const { user } = useSession();

  const getUserKey = (key: string) => {
    if (!user) {
      throw new Error(`No user session found, could not create key with prefix "${key}"`);
    }

    return `${key}-${user.id}`;
  };

  const getItem = async (key: string, options?: SecureStoreOptions) => (
    getItemAsync(getUserKey(key), options)
  );

  const setItem = (key: string, value: string, options?: SecureStoreOptions) => (
    setItemAsync(getUserKey(key), value, options)
  );

  const deleteItem = async (key: string, options?: SecureStoreOptions) => (
    deleteItemAsync(getUserKey(key), options)
  );

  return {
    getItem,
    setItem,
    deleteItem,
  }
};
