import AsyncStorage from '@react-native-async-storage/async-storage';
import { TEIP155Chain } from './EIP155Data';
import { NONCES_BY_CHAIN_ID } from './constants';

export const getLatestNonce = async (
  address: string,
  chainId: TEIP155Chain,
): Promise<number> => {
  const nonces = JSON.parse(
    (await AsyncStorage.getItem(NONCES_BY_CHAIN_ID)) ?? '{}',
  );

  const nonce = nonces[address]?.[chainId] ?? 0;

  return nonce;
};

export const saveLatestNonce = async (
  address: string,
  chainId: TEIP155Chain,
  nonce: number,
) => {
  const nonces = JSON.parse(
    (await AsyncStorage.getItem(NONCES_BY_CHAIN_ID)) ?? '{}',
  );

  if (!nonces[address]) {
    nonces[address] = {};
  }

  nonces[address][chainId] = nonce;
  await AsyncStorage.setItem(NONCES_BY_CHAIN_ID, JSON.stringify(nonces));
};

export const deleteNonces = async () => {
  await AsyncStorage.removeItem(NONCES_BY_CHAIN_ID);
};
