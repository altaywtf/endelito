import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
const { jobs, concurrency } = JSON.parse(execFileSync("/usr/bin/ruby", [
  "-ryaml", "-rjson", "-e", "puts JSON.generate(YAML.safe_load(STDIN.read, aliases: true))",
], { input: source, encoding: "utf8" }));

assert.doesNotMatch(source, /UINAF_CI|semantic-release/);
assert.equal(concurrency["cancel-in-progress"], false);
assert.equal(concurrency.queue, "max");
assert.equal(jobs.plan.needs, "verify");
assert.equal(jobs.plan.if, "github.event_name == 'push' && github.ref == 'refs/heads/main'");
assert.equal(jobs.build.needs, "plan");
assert.equal(jobs.build.if, "needs.plan.outputs.version != ''");

for (const [name, job] of Object.entries(jobs)) {
  if (name !== "sign") {
    assert.equal(job.environment, undefined);
    assert.doesNotMatch(JSON.stringify(job), /secrets/);
  }
  if (name !== "publish") assert.notEqual(job.permissions.contents, "write");
}
assert.equal(jobs.sign.environment.name, "release");
assert.doesNotMatch(JSON.stringify(jobs.sign), /actions\/checkout|make |scripts\//);
assert.equal(jobs.sign.steps[0].with["artifact-ids"], "${{ needs.build.outputs.artifact-id }}");

const signed = "${{ needs.sign.outputs.artifact-id }}";
for (const job of [jobs.trial, jobs.attest]) {
  const download = job.steps.find(step => step.uses?.startsWith("actions/download-artifact@"));
  assert.equal(download.with["artifact-ids"], signed);
}
assert.ok(jobs.attest.needs.includes("trial"));
assert.ok(jobs.publish.needs.includes("attest"));
assert.equal(jobs.publish.with["artifact-id"], signed);
assert.equal(jobs.inspect.if, "needs.publish.outputs.state == 'complete'");
assert.equal(jobs.inspect.with["require-bloodletter"], true);
for (const key of ["tag", "archives", "checksums"]) {
  assert.equal(jobs.inspect.with[key], jobs.publish.with[key]);
}
assert.equal(jobs.sign.env.ARCHIVE, jobs.publish.with.archives);
assert.equal(jobs.attest.steps.at(-1).with["subject-path"], `dist/${jobs.publish.with.archives}`);
console.log("release-contract: ok");
