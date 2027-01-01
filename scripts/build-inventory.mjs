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

// The model filter lists families, so the variants of a model share one option.
// Names the suffix rule below cannot work out are listed here, per make.
const MODEL_FAMILIES = {
  "Alfa Romeo": { "Giulia Quadrifoglio": "Giulia" },
  Audi: { "A8 L": "A8" },
  BMW: { "3 Series Gran Turismo": "3 Series" },
  Chevrolet: {
    "Malibu Limited": "Malibu",
    "Silverado 1500 LD": "Silverado 1500",
    "Silverado 1500 LTD": "Silverado 1500",
  },
  Ford: { "Expedition Max": "Expedition" },
  Honda: { "Civic Si Sedan": "Civic" },
  Hyundai: {
    "Elantra GT": "Elantra",
    "Elantra N": "Elantra",
    "Santa Fe Sport": "Santa Fe",
    "Santa Fe XL": "Santa Fe",
    "Veloster N": "Veloster",
  },
  Jeep: {
    "Wrangler JK": "Wrangler",
    "Wrangler JK Unlimited": "Wrangler",
    "Wrangler Unlimited": "Wrangler",
  },
  Kia: { "Niro EV": "Niro", "Soul EV": "Soul" },
  Lexus: { "ES 350": "ES", "IS 300": "IS", "NX 200t": "NX" },
  Lincoln: { "Navigator L": "Navigator" },
  MINI: {
    "Cooper Convertible": "Convertible",
    "Cooper Countryman": "Countryman",
    "Cooper Hardtop 4 Door": "Hardtop",
    "Hardtop 2 Door": "Hardtop",
    "Hardtop 4 Door": "Hardtop",
  },
  "Mercedes-Benz": { "GLA-Class": "GLA" },
  Mitsubishi: { "Mirage G4": "Mirage" },
  Toyota: { "Prius Prime": "Prius" },
  Volkswagen: { "Golf GTI": "Golf" },
};
// Body style, drivetrain and powertrain: never a different model on their own.
const VARIANT_SUFFIX =
  / (Sedan|Coupe|Hatchback|Cabriolet|Convertible|4-Door|2WD|4WD|4xe|Plug-In Hybrid|Hybrid)$/;

const modelFamily = (make, model) =>
  MODEL_FAMILIES[make]?.[model] ?? model.replace(VARIANT_SUFFIX, "");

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
  car.ModelFamily = modelFamily(car.Make, car.Model);
  return car;
});

writeFileSync(TARGET, JSON.stringify(inventory));
console.log(`${inventory.length} vehicles written to src/data/inventory.json`);
