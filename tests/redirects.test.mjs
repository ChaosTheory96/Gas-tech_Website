// Guards the redirect list in next.config.mjs. Needs the packages installed (npm ci).
import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../next.config.mjs";

const rules = await config.redirects();

test("every redirect is a 301 and has a fresh, unique source", () => {
  assert.ok(rules.length > 20);
  for (const r of rules) assert.equal(r.statusCode, 301, r.source);
  assert.equal(new Set(rules.map((r) => r.source)).size, rules.length);
});

test("no redirect points at another redirect (no chains) or at itself", () => {
  const sources = new Set(rules.flatMap((r) => [r.source, r.source + "/"]));
  for (const r of rules) {
    const target = r.destination.split("#")[0];
    assert.notEqual(target.replace(/\/$/, ""), r.source, r.source);
    assert.equal(sources.has(target), false, `${r.source} -> ${target} is itself redirected`);
  }
});

test("new addresses end in a slash (site uses trailing slashes)", () => {
  for (const r of rules) assert.match(r.destination.split("#")[0], /\/$/, r.source);
});
