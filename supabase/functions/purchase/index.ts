// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req: Request) => {
  // Create client with Auth context of the user that called the function.
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
  )

  const {
    data: { user },
  } = await supabaseClient.auth.getUser()

  const { data, error } = await supabaseClient
    .from('profile')
    .select()
    .eq('user_guid', user.id)
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  const borealisApiToken = data.borealis_api_token;

  console.log('borealisApiToken', borealisApiToken);

  // TODO: Validate receipt and call the Proxy API

  return new Response(JSON.stringify({ message: 'Free transactions assigned!' }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  })
})
