import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getBorealisApiToken } from "../_shared/borealis.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { proxyApiClient, getNumberValue } from "../_shared/proxy-api.ts"

serve(async (req: Request) => {
  const borealisApiToken = await getBorealisApiToken(req);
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

  console.debug("Proxy API data", { requests, responses })

  const [remainingResponse, prepaidResponse] = responses;

  const freeTransactions = getNumberValue(remainingResponse.objects[0]);
  const prepaidTransactions = getNumberValue(prepaidResponse.objects[0]);

  if (!Number.isFinite(freeTransactions)) {
    throw new Error(`Remaining transactions not found for token: ${borealisApiToken}`);
  }

  if (!Number.isFinite(prepaidTransactions)) {
    throw new Error(`Prepaid transactions not found for token: ${borealisApiToken}`);
  }

  return jsonResponse(200, {
    freeTransactions,
    prepaidTransactions,
  });
})
