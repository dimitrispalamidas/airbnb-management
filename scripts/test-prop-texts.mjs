import fs from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
fs.readFileSync(resolve(__dirname, "../.env"), "utf-8").split("\n").forEach((line) => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return;
  const eq = trimmed.indexOf("=");
  if (eq <= 0) return;
  const key = trimmed.slice(0, eq).trim();
  let val = trimmed.slice(eq + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
  process.env[key] = val;
});

(async () => {
  const t = await fetch("https://api.beds24.com/v2/authentication/token", {
    headers: { accept: "application/json", refreshToken: process.env.BEDS24_REFRESH_TOKEN },
  });
  const { token } = await t.json();
  const h = { accept: "application/json", token };

  const urls = [
    "https://api.beds24.com/v2/properties?id=327461&includeTexts=true",
    "https://api.beds24.com/v2/properties?id=327461&includeDescriptions=true",
    "https://api.beds24.com/v2/properties?id=327461&includeRooms=true&includeTexts=true",
    "https://api.beds24.com/v2/properties?id=327461&includeAll=true"
  ];

  for (const url of urls) {
    console.log(`\nFetching: ${url}`);
    const r = await fetch(url, { headers: h });
    const d = await r.json();
    if (d.data && d.data.length > 0) {
      const prop = d.data[0];
      const keys = Object.keys(prop);
      console.log("Keys:", keys.join(", "));
      if (keys.includes("texts")) console.log("FOUND TEXTS!");
      if (keys.includes("descriptions")) console.log("FOUND DESCRIPTIONS!");
      
      if (prop.roomTypes && prop.roomTypes.length > 0) {
        const roomKeys = Object.keys(prop.roomTypes[0]);
        console.log("Room Keys:", roomKeys.join(", "));
        if (roomKeys.includes("texts")) console.log("FOUND ROOM TEXTS!");
        if (roomKeys.includes("descriptions")) console.log("FOUND ROOM DESCRIPTIONS!");
      }
    } else {
      console.log("Error or no data:", d.error || "No data");
    }
  }
})();
