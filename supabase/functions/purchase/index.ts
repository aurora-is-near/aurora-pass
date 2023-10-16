import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import iap from "https://esm.sh/iap@1.1.1"
import { getUserProfile } from "../_shared/user-profile.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { proxyApiClient, getNumberValue } from "../_shared/proxy-api.ts"

async function validatePayment(
  platform: string,
  payment: Record<string, string>,
) {
  console.debug(`Validating ${platform} payment`, { payment });

  // Deno currently does not implement crypto.Sign, meaning that the JWT
  // parsing in the IAP library throws with a "not implemented" error. Disable
  // verification on Android until this is fixed.
  if (platform === 'android') {
    return;
  }

  return new Promise((resolve, reject) => {
    iap.verifyPayment(platform, payment, (error, response) => {
      if (error) {
        console.error(`Failed to validate ${platform} payment`, { error });
        reject(error);

        return;
      }

      console.debug(`Validated ${platform} payment`, { response });

      resolve(response);
    });
  });
}

async function validateAndroidPayment(
  productId: string,
  receipt: string
) {
  const serviceAccountKey = Deno.env.get('IAP_GOOGLE_SERVICE_ACCOUNT_KEY');

  if (!serviceAccountKey) {
    throw new Error('IAP_GOOGLE_SERVICE_ACCOUNT_KEY is required')
  }

  return validatePayment('google', {
    receipt,
    productId,
    packageName: 'aurora.pass.android.app',
    keyObject: JSON.parse(serviceAccountKey),
  });
}

async function validateIosPayment(
  productId: string,
  receipt: string
) {
  return validatePayment('apple', {
    receipt,
    productId,
    packageName: 'aurora.pass.app',
  });
}

async function validate(
  platform: string,
  productId: string,
  receipt: string
) {
  if (platform === 'android') {
    return validateAndroidPayment(productId, receipt);
  }

  if (platform === 'ios') {
    return validateIosPayment(productId, receipt);
  }

  throw new Error(`Invalid platform: ${platform}`);
}

serve(async (req: Request) => {
  const user = await getUserProfile(req);
  const { borealis_api_token: borealisApiToken } = user;
  const body = await req.json();
  const {
    platform,
    productId,
    numberOfTransactions,
    transactionReceipt,
  } = body

  if (!Number.isFinite(numberOfTransactions)) {
    throw new Error('numberOfTransactions is required')
  }

  if (!transactionReceipt) {
    throw new Error('transactionReceipt is required')
  }

  // TODO: Once we are comfortablethat enough people have moved over to the new
  // version of the app, we should enforce that the platform and productId are
  // provided. For now we don't as there will be old versions of the app out
  // there where these were not being sent.
  if (platform && productId) {
    await validate(platform, productId, transactionReceipt);
  }

  const requests = [
    {
      var_type: "number",
      key: `deal::apass::prepaid::${borealisApiToken}`,
    },
  ];

  const viewRes = await proxyApiClient.view(requests);
  const { responses } = await viewRes.json();

  console.debug("Proxy API data", { user, requests, responses });

  const currentPrepaidTransactions = getNumberValue(responses[0].objects[0]) ?? 0;
  const prepaidTransactions = currentPrepaidTransactions + numberOfTransactions;

  const updateRes = await proxyApiClient.update([
    {
      op_type: "set_value",
      var_type: "number",
      var_key: `deal::apass::prepaid::${borealisApiToken}`,
      number_value: String(prepaidTransactions),
    },
  ]);

  return jsonResponse(200, {
    prepaidTransactions,
  });
})
