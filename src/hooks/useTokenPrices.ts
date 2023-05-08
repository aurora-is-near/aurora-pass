import { useQuery } from 'react-query';
import coingeckoTokensMap from '../utils/coingeckoTokensMap';

// TODO: Move to database or get a subscription to Coingecko API

const FIVE_MINUTES = 1000 * 60 * 5;

const useTokenPrices = () => {
  const tokensQuery = Object.values(coingeckoTokensMap)
    .filter(Boolean)
    .join(',');

  const { data } = useQuery(
    'prices',
    async () => {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${tokensQuery}&vs_currencies=usd`,
      );

      if (!response.ok) {
        throw new Error('Response not ok.');
      }

      return response.json();
    },
    {
      staleTime: FIVE_MINUTES,
      refetchInterval: FIVE_MINUTES,
    },
  );

  return data;
};

export default useTokenPrices;
