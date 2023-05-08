import { TransactionDescription } from 'ethers/lib/utils';
import { BigNumberish, utils } from 'ethers';
import { EIP155_CHAINS, TEIP155Chain } from './EIP155Data';

export const ERC20_APPROVE_SIGHASH = '0x095ea7b3';
export const erc20ApproveInterface = new utils.Interface([
  'function approve(address spender, uint amount) public',
]);

/**
 * Queries a contract abi from aurora explorer and parse tx.data.
 * @param tx.to Contract address
 * @param tx.data Transaction data
 * @param tx.value Transaction value
 * @returns Parsed data TransactionDescription
 */
export const parseTxData = async (
  tx: { to: string; data: string; value?: BigNumberish },
  chainId: TEIP155Chain,
): Promise<TransactionDescription> => {
  if (tx.data.startsWith(ERC20_APPROVE_SIGHASH)) {
    const parsedData = erc20ApproveInterface.parseTransaction({
      data: tx.data,
      value: tx.value,
    });

    if (parsedData) {
      return parsedData;
    }
  }

  const result = await fetch(
    `${EIP155_CHAINS[chainId].explorer}/api?module=contract&action=getabi&address=${tx.to}`,
    { method: 'GET' },
  );

  const { result: abi, message, status } = await result.json();

  if (!abi || status !== '1') {
    throw new Error(message);
  }

  const contractInterface = new utils.Interface(abi);
  const parsedData = contractInterface.parseTransaction({
    data: tx.data,
    value: tx.value,
  });

  return parsedData;
};

export default parseTxData;
