const { Pool, types } = require("pg");
require("dotenv").config();

// Return DATE columns as the plain "YYYY-MM-DD" text stored in the database.
// By default pg turns a DATE into a JavaScript Date at midnight in the
// server's time zone; sent to the browser as JSON that becomes the previous
// day in UTC (e.g. 2026-12-01 -> "2026-11-30T16:00:00.000Z" in the
// Philippines), so every transaction showed one day early and anything on
// the 1st fell into the previous month's cash totals.
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, value => value);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 10
});

// An idle connection can be dropped by the database (restart, maintenance,
// network). Without this handler Node treats it as an unhandled error and
// the whole server exits; with it, the pool just opens a new connection.
pool.on("error", error => {
    console.error("Database connection lost (will reconnect):", error.message);
});

pool.connect()
    .then(client => {
        console.log("Connected to Ledger Supabase database!");
        client.release();
    })
    .catch(error => {
        console.error("Database connection failed:", error.message);
    });

module.exports = pool;