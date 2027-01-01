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
  assert.equal(job.environment, undefined);
  if (name === "sign") {
    assert.deepEqual(job.secrets, {
      APPLE_DEVELOPER_ID_CERTIFICATE_P12_BASE64: "${{ secrets.APPLE_DEVELOPER_ID_CERTIFICATE_P12_BASE64 }}",
      APPLE_DEVELOPER_ID_CERTIFICATE_PASSWORD: "${{ secrets.APPLE_DEVELOPER_ID_CERTIFICATE_PASSWORD }}",
      APPLE_NOTARY_API_KEY_P8: "${{ secrets.APPLE_NOTARY_API_KEY_P8 }}",
    });
    assert.doesNotMatch(JSON.stringify(job.with), /secrets/);
  } else if (name === "cask") {
    assert.deepEqual(job.secrets, {
      HOMEBREW_APP_PRIVATE_KEY: "${{ secrets.HOMEBREW_APP_PRIVATE_KEY }}",
    });
    assert.doesNotMatch(JSON.stringify(job.with), /secrets/);
  } else assert.doesNotMatch(JSON.stringify(job), /secrets/);
  if (name !== "publish") assert.notEqual(job.permissions.contents, "write");
}
assert.match(jobs.sign.uses, /^uinaf\/\.github\/\.github\/workflows\/sign-app\.yml@[a-f0-9]{40}$/);
assert.doesNotMatch(JSON.stringify(jobs.sign), /actions\/checkout|make |scripts\//);
assert.equal(jobs.sign.with["artifact-id"], "${{ needs.build.outputs.artifact-id }}");
assert.equal(jobs.sign.with.sha256, "${{ needs.build.outputs.sha256 }}");
assert.equal(jobs.build.steps.at(-1).with.path, "unsigned.zip");
const profile = JSON.parse(jobs.sign.with.profile);
assert.equal(profile.identifier, "local.endelito");
assert.deepEqual(profile.folder, { name: "Endelito", files: ["LICENSE", "README.md", "VERSION"] });
assert.equal(jobs.sign.with.team, "54QY62678F");
assert.deepEqual(profile.architectures, ["arm64"]);

const signed = "${{ needs.sign.outputs.artifact-id }}";
for (const job of [jobs.trial, jobs.attest]) {
  const download = job.steps.find(step => step.uses?.startsWith("actions/download-artifact@"));
  assert.equal(download.with["artifact-ids"], signed);
}
assert.ok(jobs.attest.needs.includes("trial"));
assert.ok(jobs.publish.needs.includes("attest"));
assert.deepEqual(jobs.publish.with, {
  policy: "${{ needs.plan.outputs.policy }}",
  "artifact-id": signed,
  "notes-id": "${{ needs.plan.outputs.notes-id }}",
  binding: "${{ needs.plan.outputs.binding }}",
});
assert.equal(jobs.inspect.if, "needs.publish.outputs.state == 'complete'");
assert.equal(jobs.inspect.with["require-bloodletter"], true);
const { tracks } = JSON.parse(readFileSync(new URL("../wax.json", import.meta.url), "utf8"));
const stable = tracks.find(track => track.name === "stable");
assert.equal(stable.title, "{tag}");
assert.equal(stable.destination, "tap");
assert.deepEqual(stable.assets, ["endelito-{version}-macos-arm64.zip"]);
const version = "${{ needs.plan.outputs.version }}";
const archive = stable.assets[0].replace("{version}", version);
assert.equal(jobs.inspect.with.tag, stable.prefix + version);
assert.equal(jobs.inspect.with.archives, archive);
assert.equal(jobs.inspect.with.checksums, stable.manifest);
assert.equal(profile.archive.replace("{version}", jobs.sign.with.version), archive);
assert.equal(jobs.attest.steps.at(-1).with["subject-path"], `dist/${archive}`);
assert.ok(jobs.cask.needs.includes("sign") && jobs.cask.needs.includes("publish") && jobs.cask.needs.includes("inspect"));
assert.match(jobs.cask.uses, /^uinaf\/\.github\/\.github\/workflows\/update-cask\.yml@[a-f0-9]{40}$/);
assert.deepEqual(jobs.cask.permissions, {
  actions: "read",
  contents: "read",
  attestations: "read",
  "id-token": "write",
});
assert.deepEqual(jobs.cask.with, {
  policy: "${{ needs.plan.outputs.policy }}",
  version,
  "notes-id": "${{ needs.plan.outputs.notes-id }}",
  binding: "${{ needs.publish.outputs.inspected-binding }}",
  "artifact-id": signed,
  smoke: "scripts/smoke.sh",
});
console.log("release-contract: ok");
