import { TransactionDescription as EthersTransactionDescription } from "ethers/lib/utils"
import { BigNumberish, utils } from "ethers"
import { EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"

export const ERC20_APPROVE_SIGHASH = "0x095ea7b3"
export const ERC20_TRANSFER_SIGHASH = "0xa9059cbb"
export const erc20ApproveInterface = new utils.Interface([
  "function approve(address spender, uint amount) public",
  "function transfer(address,uint)",
])
export const ethereumAccountInterface = new utils.Interface([
  "function functionCall(string receiver_id, string method_name, bytes args, uint64 gas, uint32 yoctoNear) payable",
  "function transfer(string receiver_id, uint32 yoctoNear) payable",
  "function addKey(uint8 public_key_kind, bytes public_key, uint64 nonce, bool is_full_access, bool is_limited_allowance, uint128 allowance, string receiver_id, string[] method_names) external",
  "function deleteKey(uint8 public_key_kind, bytes public_key) external",
])

export type TransactionDescription = Partial<EthersTransactionDescription> & {
  nearData?: any
  nearFunctionName?: string
  nearReceiverId?: string
}

const abiCache: { [key: string]: any } = {}

/**
 * Queries a contract abi from aurora explorer and parse tx.data.
 * @param tx.to Contract address
 * @param tx.data Transaction data
 * @param tx.value Transaction value
 * @returns Parsed data TransactionDescription
 */
export const parseTxData = async (
  tx: { to: string; data: string; value?: BigNumberish },
  chainId: TEIP155Chain
): Promise<TransactionDescription> => {
  if (
    tx.data.startsWith(ERC20_APPROVE_SIGHASH) ||
    tx.data.startsWith(ERC20_TRANSFER_SIGHASH)
  ) {
    const parsedData = erc20ApproveInterface.parseTransaction({
      data: tx.data,
      value: tx.value,
    })
    if (parsedData) {
      return parsedData
    }
  }

  if (chainId === "eip155:398" || chainId === "eip155:397") {
    const parsedData = ethereumAccountInterface.parseTransaction({
      data: tx.data,
      value: tx.value,
    })
    if (parsedData.name === "functionCall") {
      const nearReceiverId = parsedData.args.receiver_id
      const nearFunctionName = parsedData.args.method_name
      let nearData = parsedData.args[2]
      try {
        nearData = JSON.parse(
          Buffer.from(parsedData.args[2].slice(2), "hex").toString()
        )
      } catch (error) {}
      return { ...parsedData, nearData, nearFunctionName, nearReceiverId }
    } else if (parsedData.name === "transfer") {
      const nearReceiverId = parsedData.args.receiver_id
      return { ...parsedData, nearReceiverId }
    }
    return parsedData
  }

  const contract = tx.to.toLowerCase()
  let abi = abiCache[contract]
  if (abi === null) {
    throw new Error(`Abi for ${contract} already queried and not available`)
  } else if (abi === undefined) {
    const result = await fetch(
      `${EIP155_CHAINS[chainId].explorer}/api?module=contract&action=getabi&address=${contract}`,
      { method: "GET" }
    )

    const { result: abiResult, message, status } = await result.json()
    abi = abiResult

    if (!abi || status !== "1") {
      abiCache[contract] = null
      throw new Error(message)
    } else {
      abiCache[contract] = abi
    }
  }

  const contractInterface = new utils.Interface(abi)
  const parsedData = contractInterface.parseTransaction({
    data: tx.data,
    value: tx.value,
  })

  return parsedData
}

export default parseTxData
