# Project Context

This directory is the Model Harness ingestion boundary for artifacts produced upstream by
Plan Architect and Design OS.

## Expected integrated structure

```text
project-context/
├── project-manifest.yaml
├── links.yaml
├── design-to-harness-handoff.yaml
├── product-blueprint/
├── design-blueprint/
├── governance-plan.json
├── figma-map.yaml
└── implementation-handoff.md
```

Projects may use equivalent paths when the handoff explicitly maps them.

For new handoffs under Harness 2.2.0, include the approved plan at the exact path above.
Check the pinned policy, project and product versions and every control before acceptance.
See [Engineering Governance](../docs/architecture/ENGINEERING_GOVERNANCE.md).

## Authority

- Product Blueprint: product/business source of truth.
- Design Blueprint: experience contract.
- Figma: visual source of truth.
- GitHub repository: code source of truth.

Do not treat this directory as generated application code.

## Bootstrap

When an approved handoff exists, Codex should use the `ingest-project-handoff` skill before
substantial implementation work.

The handoff may be copied/exported from the Project Hub into this directory for V1. Future versions
may automate this ingestion through an orchestrator/API.
