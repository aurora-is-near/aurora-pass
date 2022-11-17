import { ethers } from "ethers"
import { getItemAsync } from "expo-secure-store"

export const getWallet = async () => {
  const walletData = await getItemAsync("wallet")

  if (!walletData) return undefined

  const { privateKey } = JSON.parse(walletData)

  return new ethers.Wallet(privateKey)
}
