import assert from "node:assert/strict";
import test from "node:test";
import { API_UNAVAILABLE_NOTE, isGithubPages, withBasePath } from "./hosting";

test("Vercel build keeps root-relative links", () => {
  assert.equal(isGithubPages, false);
  assert.equal(withBasePath("/legal/disclaimer"), "/legal/disclaimer");
  assert.equal(withBasePath("/llms.txt"), "/llms.txt");
  assert.equal(withBasePath("/"), "/");
});

test("agent copy says the JSON API and MCP tool are unavailable", () => {
  assert.match(API_UNAVAILABLE_NOTE, /JSON API and the MCP tool japan_eu_parcel_check are not available while the Vercel host is down/);
  assert.match(API_UNAVAILABLE_NOTE, /https:\/\/akiba-labs\.github\.io\/japan-eu-parcel\//);
  assert.match(API_UNAVAILABLE_NOTE, /rules\.json/);
});
