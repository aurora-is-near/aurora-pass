import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getBorealisApiToken } from "../_shared/borealis.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { proxyApiClient, getNumberValue } from "../_shared/proxy-api.ts"

serve(async (req: Request) => {
  const borealisApiToken = await getBorealisApiToken(req);
  const body = await req.json();
  const { numberOfTransactions } = body

  if (!Number.isFinite(numberOfTransactions)) {
    throw new Error('numberOfTransactions is required')
  }

  const viewRes = await proxyApiClient.view([
    {
      var_type: "number",
      key: `deal::apass::prepaid::${borealisApiToken}`,
    },
  ]);

  const { responses } = await viewRes.json();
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
