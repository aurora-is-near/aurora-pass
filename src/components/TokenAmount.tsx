import { BigNumber } from 'ethers';
import { Text } from 'react-native';
import TokenAmountFormatter from 'token-amount';

type Props = {
  amount: BigNumber | number | string;
  decimals?: number;
  digits?: number;
};

const TokenAmount = ({ amount, decimals = 18, digits = 4 }: Props) => {
  if (amount === undefined) {
    return <span>n/a</span>;
  }

  if (
    amount === 0 ||
    amount === '0' ||
    (BigNumber.isBigNumber(amount) && amount.isZero())
  ) {
    return <Text>0.00</Text>;
  }

  const formattedAmount = new TokenAmountFormatter(amount, decimals);

  return <Text>{formattedAmount.format({ digits })}</Text>;
};

export default TokenAmount;
