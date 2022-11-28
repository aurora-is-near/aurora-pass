import { ethers } from "ethers"
import { getItemAsync, setItemAsync } from "expo-secure-store"

export const createWallet = async () => {
  const wallet = ethers.Wallet.createRandom()

  const walletInfo = {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic.phrase,
  }

  await setItemAsync("wallet", JSON.stringify(walletInfo))

  return walletInfo
}

export const getWallet = async () => {
  const walletData = await getItemAsync("wallet")

  if (!walletData) return undefined

  const { privateKey } = JSON.parse(walletData)

  return new ethers.Wallet(privateKey)
}

export const deleteWallet = async () => await setItemAsync("wallet", "")
