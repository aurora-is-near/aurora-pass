import { ethers } from 'ethers';
import { Token } from '../types/custom';

const formatTokenPrice = (token: Token) => {
  if (!token.price) {
    return '$0.0';
  }

  const formattedPrice = +(
    Number(token.price) *
    Number(ethers.utils.formatUnits(token.balance, token.decimals))
  ).toFixed(2);

  return `$${formattedPrice}`;
};

export default formatTokenPrice;
