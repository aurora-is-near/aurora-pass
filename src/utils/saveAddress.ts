import { AURORA_PLUS_API_URL } from '@env';
import { utils, Wallet } from 'ethers';

const saveAddress = async (
  wallet: Wallet,
  userNonce: string,
  userId: string,
): Promise<number> => {
  const walletAddress = utils.getAddress(wallet.address);

  const signedMessage = await wallet.signMessage(
    `Add address to Aurora Pass. \n\nSecurity code: ${userNonce}.`,
  );

  const response = await fetch(`${AURORA_PLUS_API_URL}/ap/add-address`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      signedMessage,
      account: walletAddress,
      userId,
    }),
  });

  return response.status;
};

export default saveAddress;
