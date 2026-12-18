import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function validate(catalog, plan, evidence, commit) {
  const errors = [];
  const nonempty = (v) => typeof v === "string" && v.trim().length > 0;
  if (!plan || !evidence) return ["Missing governance plan or evidence"];
  for (const doc of [plan, evidence]) {
    if (doc.policyVersion !== catalog.version)
      errors.push("Policy version mismatch");
    for (const key of ["projectId", "productVersion"]) {
      if (!nonempty(doc[key]) || doc[key] !== plan[key])
        errors.push(`Invalid ${key}`);
    }
  }
  if (!nonempty(commit) || evidence.commit !== commit)
    errors.push("Stale commit evidence");
  const index = (rows, label) => {
    const map = new Map();
    if (!Array.isArray(rows)) {
      errors.push(`Missing ${label}`);
      return map;
    }
    for (const row of rows) {
      if (
        !row ||
        !catalog.controls.some((c) => c.id === row.id) ||
        map.has(row.id)
      ) {
        errors.push(`Unknown or duplicate ${label} control`);
        continue;
      }
      map.set(row.id, row);
    }
    return map;
  };
  const plans = index(plan.controls, "plan");
  const proofs = index(evidence.controls, "evidence");
  for (const control of catalog.controls) {
    const row = plans.get(control.id);
    const proof = proofs.get(control.id);
    if (
      !row ||
      typeof row.applicable !== "boolean" ||
      !["reason", "owner", "acceptance"].every((k) => nonempty(row[k]))
    ) {
      errors.push(`Invalid plan: ${control.id}`);
      continue;
    }
    if (!row.applicable) {
      if (control.trigger === "all" || proof)
        errors.push(`Invalid exclusion: ${control.id}`);
    } else if (!proof || proof.status !== "pass" || !nonempty(proof.evidence)) {
      errors.push(`Missing passing evidence: ${control.id}`);
    }
  }
  return errors;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const read = (path) => JSON.parse(readFileSync(path, "utf8"));
    const commit = execFileSync("git", ["rev-parse", "HEAD"], {
      encoding: "utf8",
    }).trim();
    const errors = validate(
      read(".harness/engineering-governance.json"),
      read("project-context/governance-plan.json"),
      read(
        process.argv[2] || ".artifacts/verification/governance-evidence.json",
      ),
      commit,
    );
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(
      "Governance structural gate passed; independent evidence review required.",
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
