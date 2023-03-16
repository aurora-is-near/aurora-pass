import { TransactionDescription } from "ethers/lib/utils"
import { EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import { utils } from "ethers"

/**
 * Queries a contract abi from aurora explorer and parse tx.data.
 * @param tx.to Contract address
 * @param tx.data Transaction data
 * @param tx.value Transaction value
 * @returns Parsed data TransactionDescription
 */
export const parseTxData = async (
  tx: { to: string; data: string; value: string },
  chainId: TEIP155Chain
): Promise<TransactionDescription> => {
  const result = await fetch(
    `${EIP155_CHAINS[chainId].explorer}/api?module=contract&action=getabi&address=${tx.to}`,
    { method: "GET" }
  )
  const { result: abi, message, status } = await result.json()
  if (!abi || status !== "1") {
    throw new Error(message)
  }
  const contractInterface = new utils.Interface(abi)
  const parsedData = contractInterface.parseTransaction({
    data: tx.data,
    value: tx.value,
  })
  return parsedData
}

export default parseTxData
