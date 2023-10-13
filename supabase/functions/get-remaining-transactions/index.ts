import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getUserProfile } from "../_shared/user-profile.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import {
  proxyApiClient,
  getNumberValue,
  getNumberVar,
} from "../_shared/proxy-api.ts"

serve(async (req: Request) => {
  const user = await getUserProfile(req);
  const { borealis_api_token: borealisApiToken } = user;
  const requests = [
    {
      var_type: "number",
      key: `deal::apass::remaining::${borealisApiToken}`,
    },
    {
      var_type: "number",
      key: `deal::apass::prepaid::${borealisApiToken}`,
    },
  ];

  const res = await proxyApiClient.view(requests);
  const { responses } = await res.json();

  console.debug("Proxy API data", { user, requests, responses })

  const [remainingResponse, prepaidResponse] = responses;

  const prepaidTransactions = getNumberValue(prepaidResponse.objects[0]);
  const freeTransactions = getNumberValue(remainingResponse.objects[0]);
  const freeTransactionsLastReset = getNumberVar(
    remainingResponse.objects[0]
  )?.last_reset;

  if (!Number.isFinite(freeTransactions)) {
    throw new Error(`Remaining transactions not found for token: ${borealisApiToken}`);
  }

  if (!Number.isFinite(prepaidTransactions)) {
    throw new Error(`Prepaid transactions not found for token: ${borealisApiToken}`);
  }

  return jsonResponse(200, {
    freeTransactions,
    freeTransactionsLastReset,
    prepaidTransactions,
  });
})
