import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getBorealisApiToken } from "../_shared/borealis.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { proxyApiClient } from "../_shared/proxy-api.ts"

serve(async (req: Request) => {
  const borealisApiToken = await getBorealisApiToken(req);

  const updateRes = await proxyApiClient.update([
    {
      op_type: 'insert',
      var_type: 'set',
      var_key: 'deal::apass::authtoken',
      set_element: borealisApiToken,
    },
    {
      op_type: "set",
      var_type: "number",
      var_key: `deal::apass::remaining::${borealisApiToken}`,
      template_key: "template::deal::apass::remaining"
    },
    {
      op_type: "set",
      var_type: "number",
      var_key: `deal::apass::prepaid::${borealisApiToken}`,
      template_key: "template::deal::apass::prepaid"
    }
  ]);

  return jsonResponse(200, { message: 'User initialised' });
})
