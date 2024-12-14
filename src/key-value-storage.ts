// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { MMKV } from "react-native-mmkv"

const storage = new MMKV()

/**
 * An interface for interacting with key-value storage.
 *
 * Used to abstract away the underlying storage mechanism, giving us the
 * flexibility to swap it out in future.
 */
export const KeyValueStorage = {
  getItem: (key: string) => {
    const item = storage.getString(key)

    return item ?? null
  },
  setItem: (key: string, value: string) => {
    return storage.set(key, value)
  },
  removeItem: (key: string) => {
    return storage.delete(key)
  },
  getAllKeys: () => {
    return storage.getAllKeys()
  },
}
