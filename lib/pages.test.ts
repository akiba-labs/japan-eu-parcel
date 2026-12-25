import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { DISCLAIMER, RULES, RULES_AS_OF } from "./euparcel";
import { API_UNAVAILABLE_NOTE, PAGES_SITE_URL, RULES_JSON_URL } from "./hosting";
import { DISCLAIMER_SHORT } from "./site";

const root = join(import.meta.dirname, "..");
const llms = readFileSync(join(root, "public", "llms.txt"), "utf8");
const page = readFileSync(join(root, "app", "page.tsx"), "utf8");
const footer = readFileSync(join(root, "components", "site-footer.tsx"), "utf8");
const matrix = JSON.parse(readFileSync(join(root, "lib", "jp-1109-matrix.json"), "utf8")) as Record<string, string[]>;

function assertNoLiveApiClaims(label: string, text: string) {
  assert.doesNotMatch(text, /AI agents can call https:\/\/japan-eu-parcel\.vercel\.app\/api\/check/, `${label} still tells agents to call the Vercel API`);
  assert.doesNotMatch(text, /^(GET|POST) https:\/\/japan-eu-parcel\.vercel\.app\/api\/check/m, `${label} still documents live GET/POST calls to the Vercel API`);
  assert.doesNotMatch(text, /MCP:\s*tool japan_eu_parcel_check/, `${label} still lists japan_eu_parcel_check as an available MCP tool`);
  assert.doesNotMatch(text, /Yes\. GET or POST https:\/\/japan-eu-parcel\.vercel\.app/, `${label} still says the Vercel API is available`);
}

describe("agent-facing copy", () => {
  it("points llms.txt at GitHub Pages and the static rules JSON", () => {
    assert.match(llms, /^Site:\s*https:\/\/akiba-labs\.github\.io\/japan-eu-parcel\/?\s*$/m);
    assert.match(llms, new RegExp(RULES_JSON_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(llms, /JSON API and the MCP tool japan_eu_parcel_check are not available while the Vercel host is down/);
    assert.match(llms, /works in the browser/);
    assert.match(llms, /Educational, not advice; not affiliated with Japan Post, Zonos or the EU/);
    assertNoLiveApiClaims("public/llms.txt", llms);
  });

  it("does not tell agents on the page or footer to call the dead API or MCP tool", () => {
    assert.match(page, /API_UNAVAILABLE_NOTE/);
    assert.match(footer, /API_UNAVAILABLE_NOTE/);
    assert.doesNotMatch(page, /AI agents can call \$\{PUBLIC_URL\}\/api\/check/);
    assert.doesNotMatch(page, /MCP tool japan_eu_parcel_check on free-agent-tools/);
    const og = readFileSync(join(root, "app", "opengraph-image.tsx"), "utf8");
    assert.doesNotMatch(og, /Free JSON API/);
    assert.match(API_UNAVAILABLE_NOTE, /not available while the Vercel host is down/);
    assert.match(API_UNAVAILABLE_NOTE, /works in the browser/);
    assert.equal(PAGES_SITE_URL, "https://akiba-labs.github.io/japan-eu-parcel");
  });
});

describe("rules.json", () => {
  it("is valid JSON built from the repo's existing rules and matrix", () => {
    const rulesPath = join(root, "public", "rules.json");
    assert.equal(existsSync(rulesPath), true, "public/rules.json is missing; run npm run write:rules");
    const rules = JSON.parse(readFileSync(rulesPath, "utf8")) as {
      disclaimer: string;
      disclaimerShort: string;
      rulesAsOf: string;
      countries: unknown[];
      japanPostTable: Record<string, string[]>;
      germany: { rule: string };
      site: string;
    };
    assert.equal(rules.disclaimer, DISCLAIMER);
    assert.equal(rules.disclaimerShort, DISCLAIMER_SHORT);
    assert.match(rules.disclaimer, /Educational checklist, not customs, tax or legal advice/);
    assert.match(rules.disclaimerShort, /not affiliated with Japan Post, Zonos/);
    assert.equal(rules.rulesAsOf, RULES_AS_OF);
    assert.equal(rules.site, `${PAGES_SITE_URL}/`);
    assert.equal(rules.countries.length, RULES.countries.length);
    assert.deepEqual(rules.japanPostTable, matrix);
    assert.equal(rules.germany.rule, RULES.germany.rule);
  });
});

describe("Pages export", () => {
  const outDir = join(root, "out");
  it("does not advertise the dead Vercel API or missing MCP tool, and publishes rules.json", { skip: !existsSync(outDir) }, () => {
    const outLlms = readFileSync(join(outDir, "llms.txt"), "utf8");
    const home = readFileSync(join(outDir, "index.html"), "utf8");
    const outRulesPath = join(outDir, "rules.json");
    assert.equal(existsSync(outRulesPath), true, "out/rules.json is missing");
    const outRules = JSON.parse(readFileSync(outRulesPath, "utf8")) as { disclaimer: string; japanPostTable: Record<string, string[]> };
    assert.match(outLlms, /^Site:\s*https:\/\/akiba-labs\.github\.io\/japan-eu-parcel\/?\s*$/m);
    assert.match(outLlms, /https:\/\/akiba-labs\.github\.io\/japan-eu-parcel\/rules\.json/);
    assertNoLiveApiClaims("out/llms.txt", outLlms);
    assertNoLiveApiClaims("out/index.html", home);
    assert.match(home, /not available while the Vercel host is down/);
    assert.match(home, /works in the browser/);
    assert.match(outRules.disclaimer, /Educational checklist, not customs, tax or legal advice/);
    assert.deepEqual(outRules.japanPostTable, matrix);
  });
});
