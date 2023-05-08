import { BigNumber, utils } from 'ethers';

const getBigNumberAmount = (amount: string, decimals: number): BigNumber => {
  try {
    amount = amount.replace(/,/g, '.');

    return utils.parseUnits(amount, decimals);
  } catch (error) {
    return utils.parseUnits('0', decimals);
  }
};

export default getBigNumberAmount;
