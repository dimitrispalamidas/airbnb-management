/**
 * Probe Viva Retrieve Transaction with both OAuth and Basic Auth surfaces
 * to find which one actually returns the transaction we just got via webhook.
 */

const txId = process.argv[2] ?? "ed682e23-2445-4d9a-a5af-7efdf7dab7b0";

const accountsUrl = process.env.VIVA_ACCOUNTS_URL;
const apiUrl = process.env.VIVA_API_URL;
const baseUrl = process.env.VIVA_BASE_URL;
const clientId = process.env.VIVA_CLIENT_ID;
const clientSecret = process.env.VIVA_CLIENT_SECRET;
const merchantId = process.env.VIVA_MERCHANT_ID;
const apiKey = process.env.VIVA_API_KEY;

console.log("ENV:", {
  apiUrl,
  baseUrl,
  hasClient: Boolean(clientId && clientSecret),
  hasBasic: Boolean(merchantId && apiKey),
});

const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
const tokenRes = await fetch(`${accountsUrl}/connect/token`, {
  method: "POST",
  headers: {
    Authorization: `Basic ${basic}`,
    "Content-Type": "application/x-www-form-urlencoded",
  },
  body: "grant_type=client_credentials",
});
const tokenJson = await tokenRes.json();
const accessToken = tokenJson.access_token;
console.log(
  "OAuth token ok:",
  Boolean(accessToken),
  "expires_in:",
  tokenJson.expires_in,
);

console.log(
  "\n=== A) OAuth Bearer @ /checkout/v2/transactions/" + txId + " ===",
);
const a = await fetch(`${apiUrl}/checkout/v2/transactions/${txId}`, {
  headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
});
console.log("status:", a.status);
console.log((await a.text()).slice(0, 800));

if (merchantId && apiKey) {
  console.log("\n=== B) Basic Auth @ /api/transactions/" + txId + " ===");
  const basicAuth = Buffer.from(`${merchantId}:${apiKey}`).toString("base64");
  const b = await fetch(`${baseUrl}/api/transactions/${txId}`, {
    headers: {
      Authorization: `Basic ${basicAuth}`,
      Accept: "application/json",
    },
  });
  console.log("status:", b.status);
  console.log((await b.text()).slice(0, 800));
} else {
  console.log("\n(skipping basic-auth path: VIVA_MERCHANT_ID or VIVA_API_KEY missing)");
}

console.log("\n=== C) OAuth Bearer @ /api/transactions/" + txId + " ===");
const c = await fetch(`${apiUrl}/api/transactions/${txId}`, {
  headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
});
console.log("status:", c.status);
console.log((await c.text()).slice(0, 800));
