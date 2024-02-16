/* eslint-disable no-console */
const { createClient } = require("@supabase/supabase-js")
const fs = require("fs")
const path = require("path")

const addresses = []
const value = process.argv[2]
const isCsv = value.endsWith(".csv")

fs.readFileSync("winners.csv", "utf8")
  .split("\n")
  .forEach((line) => {
    addresses.push(line.split(",")[0])
  })

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
)

const getColumnName = (columnValue) => {
  if (columnValue.startsWith("0x")) {
    return "wallet_address"
  }

  if (/.+@.+..+/.test(columnValue)) {
    return "email"
  }

  return null
}

const getRow = async (columnName, columnValue) => {
  const { data } = await client
    .from("profile")
    .select("*")
    .eq(columnName, columnValue)
    .maybeSingle()

  return data
}

const processCsv = async () => {
  const csvLines = fs
    .readFileSync(path.join(process.cwd(), value), "utf8")
    .split("\n")
    .map((line) => line.trim().split(",").filter(Boolean))
    .slice(0, 100)

  const columnNames = csvLines[0].map(getColumnName)
  const index = columnNames.findIndex((name) => !!name)

  if (index < 0) {
    throw new Error("No valid column found in CSV file.")
  }

  const results = await Promise.all(
    csvLines.map(async (line) => getRow(columnNames[index], line[index]))
  )

  let header = []
  const output = results.map((row) => {
    if (!row) {
      return ""
    }

    if (!header.length) {
      header = Object.keys(row)
    }

    return Object.values(row).join(",")
  })

  fs.writeFileSync(
    path.join(__dirname, "..", "output.csv"),
    [header, ...output].join("\n")
  )
}

const run = async () => {
  if (isCsv) {
    await processCsv()

    return
  }

  const columnName = getColumnName(value)
  const row = await getRow(columnName, value)

  console.table(row)
  console.log(
    `Purchase logs: https://supabase.com/dashboard/project/fxaswgyrcqnnzibvrvme/functions/purchase/logs?s=${row.borealis_api_token}`
  )
}

run()
