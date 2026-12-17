import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { validate } from "./governance-gate.mjs";

const catalog = JSON.parse(
  readFileSync(
    new URL("../.harness/engineering-governance.json", import.meta.url),
  ),
);
function fixture() {
  const meta = {
    policyVersion: catalog.version,
    projectId: "test",
    productVersion: "1",
  };
  return [
    {
      ...meta,
      controls: catalog.controls.map((c) => ({
        id: c.id,
        applicable: true,
        reason: "test",
        owner: "test",
        acceptance: "test",
      })),
    },
    {
      ...meta,
      commit: "abc",
      controls: catalog.controls.map((c) => ({
        id: c.id,
        status: "pass",
        evidence: "test reference",
      })),
    },
  ];
}
test("catalog covers 74 mapped requirements", () => {
  const sources = catalog.controls.flatMap((c) => c.sources);
  assert.equal(sources.length, 74);
  assert.equal(new Set(sources).size, 74);
});
test("complete evidence passes structural gate", () => {
  assert.deepEqual(validate(catalog, ...fixture(), "abc"), []);
});
test("missing, stale, duplicate and pending evidence fails", () => {
  const [p, e] = fixture();
  assert.ok(validate(catalog, p, null, "abc").length);
  assert.ok(validate(catalog, p, e, "def").length);
  e.controls.push(e.controls[0]);
  assert.ok(validate(catalog, p, e, "abc").length);
  e.controls.pop();
  e.controls[0].status = "pending";
  assert.ok(validate(catalog, p, e, "abc").length);
});
test("mandatory control cannot be excluded", () => {
  const [p, e] = fixture();
  p.controls[0].applicable = false;
  e.controls.shift();
  assert.ok(validate(catalog, p, e, "abc").length);
});
