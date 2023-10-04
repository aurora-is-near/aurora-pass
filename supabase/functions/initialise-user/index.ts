import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getUserProfile } from "../_shared/user-profile.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { proxyApiClient } from "../_shared/proxy-api.ts"

serve(async (req: Request) => {
  const user = await getUserProfile(req);
  const { borealis_api_token: borealisApiToken } = user;
  const requests = [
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
  ];

  await proxyApiClient.update(requests);

  console.debug('Proxy API data', { user, requests })

  return jsonResponse(200, { message: 'User initialised' });
})
