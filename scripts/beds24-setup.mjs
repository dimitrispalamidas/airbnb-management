/**
 * Script to exchange a Beds24 API V2 Invite Code for a permanent Refresh Token.
 * Run this locally via Node.js to get the token to put in your .env file.
 */

const INVITE_CODE = process.argv[2];

if (!INVITE_CODE) {
  console.error("Usage: node beds24-setup.mjs <INVITE_CODE>");
  console.error("Get your invite code from Beds24 Settings > Account > Access");
  process.exit(1);
}

async function run() {
  console.log(`Exchanging invite code "${INVITE_CODE}" for refresh token...`);
  try {
    const res = await fetch("https://api.beds24.com/v2/authentication/setup", {
      method: "GET",
      headers: {
        "accept": "application/json",
        "code": INVITE_CODE,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`Error ${res.status}: ${text}`);
      process.exit(1);
    }

    const data = await res.json();
    console.log("\n✅ Success! Add this to your .env file:\n");
    console.log(`BEDS24_REFRESH_TOKEN=${data.refreshToken}`);
    console.log("\nNote: Keep this token safe. It will not expire as long as it's used within 30 days.");
    
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

run();
