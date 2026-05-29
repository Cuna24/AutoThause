import pg from "pg";
import "dotenv/config";

async function test() {
  const client = new pg.Client({ 
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  try {
    await client.connect();
    console.log("Connection successful!");
    const res = await client.query("SELECT NOW()");
    console.log("Server time:", res.rows[0]);
    await client.end();
  } catch (err) {
    console.error("Connection failed!");
    console.error(err);
    process.exit(1);
  }
}

test();
