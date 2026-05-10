import fs from "fs";
(async () => {
  const r = await fetch("https://api.beds24.com/v2/swagger.json");
  if (!r.ok) {
    console.log("Failed to fetch swagger.json", r.status);
    return;
  }
  const swagger = await r.json();
  
  // Look at GET /properties parameters
  const getProps = swagger.paths["/properties"]?.get;
  if (getProps) {
    console.log("GET /properties parameters:");
    getProps.parameters.forEach(p => console.log(`  - ${p.name} (${p.type}): ${p.description}`));
  }
  
  // Look at the Property schema
  const propSchema = swagger.components?.schemas?.property || swagger.definitions?.property;
  if (propSchema) {
    console.log("\nProperty schema properties:");
    console.log(Object.keys(propSchema.properties || {}).join(", "));
  }
})();
