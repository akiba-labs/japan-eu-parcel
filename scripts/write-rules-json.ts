/**
 * Write public/rules.json from the checker's existing rule data.
 * GitHub Pages copies public/ into the static export, so agents can GET
 * https://akiba-labs.github.io/japan-eu-parcel/rules.json while the Vercel API is down.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DISCLAIMER, RULES, RULES_AS_OF, SOURCES } from "../lib/euparcel";
import { PAGES_SITE_URL, RULES_JSON_URL } from "../lib/hosting";
import { DISCLAIMER_SHORT, HONESTY, SITE_NAME } from "../lib/site";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const matrix = JSON.parse(readFileSync(join(root, "lib", "jp-1109-matrix.json"), "utf8")) as Record<
  string,
  string[]
>;

export function rulesJsonPayload() {
  return {
    name: SITE_NAME,
    site: `${PAGES_SITE_URL}/`,
    rulesJson: RULES_JSON_URL,
    rulesAsOf: RULES_AS_OF,
    disclaimer: DISCLAIMER,
    disclaimerShort: DISCLAIMER_SHORT,
    honesty: HONESTY,
    agentAccess: {
      browserChecker: `${PAGES_SITE_URL}/`,
      rulesJson: RULES_JSON_URL,
      jsonApiAvailable: false,
      mcpToolAvailable: false,
      note: "The JSON API and the MCP tool japan_eu_parcel_check are not available while the Vercel host is down. Use the browser checker or this rules JSON.",
    },
    ...RULES,
    japanPostTable: matrix,
    sources: SOURCES,
  };
}

export function writeRulesJson(dest = join(root, "public", "rules.json")) {
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, `${JSON.stringify(rulesJsonPayload(), null, 2)}\n`);
  return dest;
}

const invokedDirectly = process.argv[1]?.includes("write-rules-json");
if (invokedDirectly) writeRulesJson(process.argv[2]);
