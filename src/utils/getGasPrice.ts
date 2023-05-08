import { BigNumber, providers } from 'ethers';
import { TEIP155Chain } from './EIP155Data';

const getGasPrice = async (
  chainId: TEIP155Chain,
  provider: providers.JsonRpcProvider,
): Promise<BigNumber> => {
  try {
    if (chainId === 'eip155:1313161556') {
      // NOTE: innovation silo doesn't have free transactions so query gasPrice.
      const gasPrice = await provider.getGasPrice();

      return gasPrice;
    } else {
      // NOTE: only free transactions available on Aurora (topup with apple/google pay)
      return BigNumber.from(0);
    }
  } catch (error) {
    console.log('Failed to query gasPrice', error);

    return BigNumber.from(0);
  }
};

export default getGasPrice;
