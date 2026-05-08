import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Simple manual .env parser so we don't need any npm packages
const envPath = resolve(__dirname, "../.env");
const envFile = fs.readFileSync(envPath, "utf-8");
envFile.split("\n").forEach((line) => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return;
  const eq = trimmed.indexOf("=");
  if (eq <= 0) return;
  const key = trimmed.slice(0, eq).trim();
  let val = trimmed.slice(eq + 1).trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1);
  }
  process.env[key] = val;
});

const REFRESH_TOKEN = process.env.BEDS24_REFRESH_TOKEN;

if (!REFRESH_TOKEN) {
  console.error("❌ BEDS24_REFRESH_TOKEN is not set in .env");
  process.exit(1);
}

async function testBeds24() {
  console.log("1️⃣  Exchanging Refresh Token for Access Token...");
  
  const tokenRes = await fetch("https://api.beds24.com/v2/authentication/token", {
    method: "GET",
    headers: {
      "accept": "application/json",
      "refreshToken": REFRESH_TOKEN,
    },
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    console.error("❌ Failed to get access token:", text);
    process.exit(1);
  }

  const tokenData = await tokenRes.json();
  const token = tokenData.token;
  console.log("✅ Got Access Token! (Starts with:", token.substring(0, 10) + "...)");

  console.log("\n2️⃣  Fetching properties from your Beds24 account...");

  const propsRes = await fetch("https://api.beds24.com/v2/properties", {
    method: "GET",
    headers: {
      "accept": "application/json",
      "token": token,
    },
  });

  if (!propsRes.ok) {
    const text = await propsRes.text();
    console.error("❌ Failed to fetch properties:", text);
    process.exit(1);
  }

  const propsData = await propsRes.json();
  
  console.log("✅ Success! API communication is working 100%.");
  console.log("\n--- Properties found in Beds24 ---");
  
  if (!propsData.data || propsData.data.length === 0) {
    console.log("0 properties found (This is correct since you haven't imported them from Airbnb yet!).");
  } else {
    propsData.data.forEach((p) => {
      console.log(`\nProperty: ${p.name} (ID: ${p.id})`);
      if (p.roomTypes) {
        p.roomTypes.forEach((r) => {
          console.log(`  └─ Room: ${r.name} (Room ID: ${r.id}) <- THIS is the beds24_room_id you need!`);
        });
      }
    });
  }
  
  console.log("\n🎉 Ready to proceed with importing from Airbnb in their UI!");
}

testBeds24();
