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

test("policy 1.1.0 requires all 32 controls and matching evidence", () => {
  assert.equal(catalog.version, "1.1.0");
  assert.equal(catalog.controls.length, 32);
  assert.equal(new Set(catalog.controls.map((c) => c.id)).size, 32);
  const [plan, evidence] = fixture();
  for (const patch of [
    { policyVersion: "1.0.0" },
    { projectId: "different" },
    { productVersion: "2" },
    { controls: evidence.controls.slice(1) },
  ]) {
    assert.ok(validate(catalog, plan, { ...evidence, ...patch }, "abc").length);
  }
  plan.controls.pop();
  assert.ok(validate(catalog, plan, evidence, "abc").length);
});

test("conditional exclusions need justification and no evidence", () => {
  const [plan, evidence] = fixture();
  const index = catalog.controls.findIndex((c) => c.trigger === "ui");
  plan.controls[index].applicable = false;
  assert.ok(validate(catalog, plan, evidence, "abc").length);
  evidence.controls.splice(index, 1);
  assert.deepEqual(validate(catalog, plan, evidence, "abc"), []);
  plan.controls[index].reason = " ";
  assert.ok(validate(catalog, plan, evidence, "abc").length);
});
