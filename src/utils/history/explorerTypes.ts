import { TEIP155Chain } from "../EIP155Data"

export type ExplorerTx = {
  to: string
  from: string
  input: string
  value: string
  hash: string
  nearHash?: string
  txreceipt_status: string
  timeStamp: string
  gasPrice: string
  gas: string
  nonce: string
}
export type InternalExplorerTx = {
  transactionHash: string
  to: string
  from: string
  value: string
  timeStamp: string
}
export type ExplorerFtEvent = {
  to: string
  from: string
  value: string
  hash: string
  timeStamp: string
  contractAddress: string
  tokenDecimal: string
  tokenName: string
  tokenSymbol: string
}
export type ExplorerData = {
  fromToTxs: ExplorerTx[] | null
  fromToInternal: InternalExplorerTx[] | null
  ftEvents: ExplorerFtEvent[] | null
  chainId: TEIP155Chain
}
