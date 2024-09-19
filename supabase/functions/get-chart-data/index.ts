import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { jsonResponse } from "../_shared/json-response.ts"
import { createClient } from "jsr:@supabase/supabase-js@2"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
const COINGECKO_API_KEY = Deno.env.get("COINGECKO_API_KEY")

serve(async (req: Request) => {
  const { token } = await req.json()

  const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!)

  const FIFTEEN_MINUTES_AGO = new Date(Date.now() - 15 * 60 * 1000)

  // Check if fresh data is already in the database (less than 15 minutes old)
  const { data: existingData, error } = await supabase
    .from("chart_data")
    .select("created_at, data")
    .eq("token", token)
    .gte("updated_at", FIFTEEN_MINUTES_AGO.toISOString())
    .limit(1)
    .maybeSingle()

  if (error) {
    throw new Error("Error fetching data.")
  }

  if (existingData) {
    return jsonResponse(200, existingData.data)
  }

  // Fetch fresh data from Coingecko
  const response = await fetch(
    `https://pro-api.coingecko.com/api/v3/coins/${token}/market_chart?vs_currency=usd&days=1`,
    {
      headers: {
        accept: "application/json",
        "x-cg-pro-api-key": COINGECKO_API_KEY!,
      },
    }
  )

  if (!response.ok) {
    throw new Error("Error fetching data.")
  }

  const data = await response.json()

  const { prices } = data || {}

  if (!prices?.length) {
    throw new Error("No data found.")
  }

  // Format and make the interval 5 minutes
  const formattedPrices = prices
    .map((price: [number, number]) => price[1])
    .filter(
      (_: number, index: number) =>
        // Keep the first and the last to get the most accurate % change data for the duration, but in between just take every 5 minutes
        index === 0 || index % 5 === 0 || index === prices.length - 1
    )

  // Save fresh data to the database
  const { error: upsertError } = await supabase
    .from("chart_data")
    .upsert(
      [{ token, updated_at: new Date().toISOString(), data: formattedPrices }],
      {
        onConflict: "token",
      }
    )

  if (upsertError) {
    console.error(upsertError)
    return jsonResponse(200, formattedPrices)
  }

  return jsonResponse(200, formattedPrices)
})
