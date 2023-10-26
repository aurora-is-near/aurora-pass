import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getUserProfile } from "../_shared/user-profile.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { helpscoutApiClient } from "../_shared/helpscout.ts"

serve(async (req: Request) => {
  const user = await getUserProfile(req);
  const data = await req.json();

  const viewRes = await helpscoutApiClient.createConversation(
    user.email,
    data,
  );

  return jsonResponse(200, { message: 'Support request submitted' });
})
