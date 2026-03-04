import { readFile } from "fs/promises";
import { Client } from "pg";
import "dotenv/config";

async function main() {
  const connectionString = process.env.SUPABASE_DB_URL;

  if (!connectionString) {
    throw new Error(
      "SUPABASE_DB_URL is not set. Add it to your local env before running this script."
    );
  }

  const sql = await readFile("db/schema.sql", "utf8");
  const client = new Client({ connectionString });

  try {
    await client.connect();
    await client.query(sql);
    console.log("Schema applied successfully.");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Failed to apply schema:", error);
  process.exit(1);
});

