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
  
  const r = await fetch("https://api.beds24.com/v2/swagger.json", {
    headers: { accept: "application/json", token }
  });
  
  if (!r.ok) {
    console.log("Failed to fetch swagger.json:", r.status, await r.text());
    return;
  }
  
  const swagger = await r.json();
  fs.writeFileSync(resolve(__dirname, "swagger.json"), JSON.stringify(swagger, null, 2));
  console.log("✅ Saved swagger.json");
  
  // Search for description/text fields in the schema
  const schemas = swagger.components?.schemas || swagger.definitions || {};
  console.log("\nSearching for 'description' or 'text' in schemas:");
  
  for (const [name, schema] of Object.entries(schemas)) {
    if (!schema.properties) continue;
    const props = Object.keys(schema.properties);
    const matches = props.filter(p => p.toLowerCase().includes('desc') || p.toLowerCase().includes('text'));
    if (matches.length > 0) {
      console.log(`- ${name}: ${matches.join(', ')}`);
    }
  }
  
  // Look at GET /properties parameters
  const getProps = swagger.paths["/properties"]?.get;
  if (getProps) {
    console.log("\nGET /properties parameters:");
    getProps.parameters.forEach(p => console.log(`  - ${p.name}: ${p.description}`));
  }
})();
