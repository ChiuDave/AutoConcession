// Turns src/data/vehicles.csv into the small JSON file the site loads.
// Run `npm run inventory` after changing the CSV, then commit the result.
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE = new URL("../src/data/vehicles.csv", import.meta.url);
const TARGET = new URL("../src/data/inventory.json", import.meta.url);

// Only what the pages display: dealer-only columns (Invoice, BookValue...) stay out.
const TEXT_FIELDS = [
  "VIN", "Make", "Model", "ExteriorColor", "InteriorColor", "Ext_Color_Generic",
  "Int_Color_Generic", "Transmission", "Fuel_Type", "description", "Image_Link",
];
const NUMBER_FIELDS = ["Year", "Miles", "SellingPrice"];
const REQUIRED_FIELDS = ["VIN", "Make", "Model", "Fuel_Type", ...NUMBER_FIELDS];

const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") field += char;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
};

const [header, ...lines] = parseCsv(readFileSync(SOURCE, "utf8"));
const inventory = lines.map((line, index) => {
  const source = Object.fromEntries(header.map((name, i) => [name, line[i]]));
  const car = {};
  for (const name of TEXT_FIELDS) car[name] = source[name] || null;
  for (const name of NUMBER_FIELDS) car[name] = source[name] ? Number(source[name]) : null;
  for (const name of REQUIRED_FIELDS) {
    if (car[name] === null || Number.isNaN(car[name])) {
      throw new Error(`Row ${index + 2}: missing or invalid ${name}`);
    }
  }
  return car;
});

writeFileSync(TARGET, JSON.stringify(inventory));
console.log(`${inventory.length} vehicles written to src/data/inventory.json`);
