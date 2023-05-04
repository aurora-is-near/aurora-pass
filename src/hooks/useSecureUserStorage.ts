import {
  SecureStoreOptions,
  deleteItemAsync,
  getItemAsync,
  setItemAsync,
} from "expo-secure-store"
import { useSession } from "../providers/Session/SessionProvider";
import { useCallback } from "react";

export const useSecureUserStorage = () => {
  const { user } = useSession();

  const getUserKey = useCallback((key: string) => {
    if (!user) {
      throw new Error(`No user session found, could not get key with prefix "${key}"`);
    }

    return `${key}-${user.id}`;
  }, [user]);

  const getItem = useCallback(async (key: string, options?: SecureStoreOptions) => (
    getItemAsync(getUserKey(key), options)
  ), [getUserKey]);

  const setItem = useCallback((key: string, value: string, options?: SecureStoreOptions) => (
    setItemAsync(getUserKey(key), value, options)
  ), [getUserKey]);

  const deleteItem = useCallback(async (key: string, options?: SecureStoreOptions) => (
    deleteItemAsync(getUserKey(key), options)
  ), [getUserKey]);

  return {
    getItem,
    setItem,
    deleteItem,
  }
};
