import { BigNumber, Contract, providers, utils } from 'ethers';
import { Token, TokenInfo } from '../types/custom';
import { TEIP155Chain } from './EIP155Data';

export const getBalance = async (
  erc20Address: string,
  userAddress: string,
  provider: providers.JsonRpcProvider,
): Promise<BigNumber> => {
  const token = new Contract(
    erc20Address,
    ['function balanceOf(address owner) view returns (uint)'],
    provider,
  );

  const balance = await token.balanceOf(userAddress);

  return balance;
};

export const getTokenBalances = async (
  userAddress: string,
  erc20Tokens: TokenInfo[],
  provider: providers.JsonRpcProvider,
  nativeCurrency: {
    decimals: number;
    name: string;
    symbol: string;
    logoURI: string;
  },
  chain: TEIP155Chain,
): Promise<Token[]> => {
  if (!utils.isAddress(userAddress)) {
    return [];
  }

  const balances: (Token | null)[] = [];
  const batchSize = 99;

  for (let i = 0; i < erc20Tokens.length; ) {
    const tokens: (Token | null)[] = (
      await Promise.all([
        ...erc20Tokens.slice(i, i + batchSize).map(async (token) => {
          try {
            const balance = await getBalance(
              token.address,
              userAddress,
              provider,
            );

            return { ...token, balance, chain };
          } catch (error) {
            // console.log(error)
            return null;
          }
        }),
      ])
    ).filter((token) => token !== null);

    balances.push(...tokens);
    i += batchSize;
  }

  const nativeBalance = await provider.getBalance(userAddress);
  const nativeToken = {
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    symbol: nativeCurrency.symbol,
    name: nativeCurrency.name,
    decimals: nativeCurrency.decimals,
    logoURI: nativeCurrency.logoURI,
    balance: nativeBalance,
    chain,
  };

  balances.push(nativeToken);

  return balances.filter(
    (token): token is Token => token !== null && !token.balance.isZero(),
  );
};
