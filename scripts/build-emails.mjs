// Fills the [[company]] fields of the email templates from email-templates/company.json.
// Run `npm run emails`, then paste each file of email-templates/dist into EmailJS.
// The {{fields}} are left alone: EmailJS fills them from the contact form.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const FOLDER = new URL("../email-templates/", import.meta.url);
const OUTPUT = new URL("dist/", FOLDER);
const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

const company = JSON.parse(readFileSync(new URL("company.json", FOLDER), "utf8"));

mkdirSync(OUTPUT, { recursive: true });
for (const file of ["customer.html", "dealer.html"]) {
  const html = readFileSync(new URL(file, FOLDER), "utf8").replace(/\[\[(\w+)\]\]/g, (_, key) => {
    if (!company[key]) throw new Error(`${file}: "${key}" is missing from company.json`);
    return company[key].replace(/[&<>"]/g, (char) => ENTITIES[char]);
  });
  writeFileSync(new URL(file, OUTPUT), html);
  console.log(`email-templates/dist/${file}`);
}
