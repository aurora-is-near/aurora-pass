import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getUserProfile } from "../_shared/user-profile.ts"
import { jsonResponse } from "../_shared/json-response.ts"

serve(async (req: Request) => {
  const { data, error } = await getUserProfile(req);

  if (error) {
    return jsonResponse(500, { error: error.message });
  }

  const borealisApiToken = data.borealis_api_token;

  if (!borealisApiToken) {
    return jsonResponse(500, { error: 'No Borealis API token found for user' });
  }

  // TODO: Validate receipt and call the Proxy API

  return jsonResponse(200, { message: 'Free transactions assigned!' });
})
