# Agent Guide

[Contributing](CONTRIBUTING.md) covers build, verify, UI checks, and
invariants. The security-review invariant needs user approval.

## Rules

- When changing menu controls, bundle IDs, state paths, or build targets,
  update README and Contributing in the same change.

## Verification

Docs-only changes need no build or UI check. `make doctor` snapshots the
environment, build, processes, and state files for debugging.

## Delivery

Push to `main` or squash-merge a PR; [CI](.github/workflows/ci.yml) and
[.releaserc.json](.releaserc.json) decide what publishes. `v*` tags and
releases are immutable: to recover a failed publish, fix the cause and rerun
the failed workflow. If its draft has no attestation, delete the draft and push
a `fix:` commit, which releases the next version.
