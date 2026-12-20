import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
const releaseStart = ci.search(/^  release:\s*$/m);
assert.notEqual(releaseStart, -1, "ci.yml must define a release job");
const afterRelease = ci.slice(releaseStart + 1);
const nextJobOffset = afterRelease.search(/^  \S/m);
const releaseJob = nextJobOffset === -1 ? ci.slice(releaseStart) : ci.slice(releaseStart, releaseStart + 1 + nextJobOffset);

const concurrencyStart = releaseJob.search(/^    concurrency:\s*$/m);
assert.notEqual(concurrencyStart, -1, "release job must define concurrency");
const afterConcurrency = releaseJob.slice(concurrencyStart + 1);
const nextKeyOffset = afterConcurrency.search(/^    \S/m);
const concurrencyBlock = nextKeyOffset === -1 ? releaseJob.slice(concurrencyStart) : releaseJob.slice(concurrencyStart, concurrencyStart + 1 + nextKeyOffset);
assert.match(concurrencyBlock, /^      cancel-in-progress:\s*false\s*(?:#.*)?$/m, "release job concurrency must set cancel-in-progress: false");

const pluginMatch = releaseJob.match(/@semantic-release\/github@(\d+)\.(\d+)\.(\d+)/);
assert.ok(pluginMatch, "release job must pin @semantic-release/github version");
const [major, minor, patch] = pluginMatch.slice(1).map(Number);
const meetsMinimum = major > 12 || (major === 12 && (minor > 0 || (minor === 0 && patch >= 9)));
assert.ok(meetsMinimum, `@semantic-release/github must be >= 12.0.9, found ${major}.${minor}.${patch}`);

const releaserc = JSON.parse(readFileSync(new URL("../.releaserc.json", import.meta.url), "utf8"));
const commitPlugin = releaserc.plugins.find(([name]) => name === "@jno21/semantic-release-github-commit");
for (const role of ["author", "committer"]) {
  assert.deepEqual(
    [commitPlugin[1][`${role}Name`], commitPlugin[1][`${role}Email`]],
    ["semantic-release-bot", "semantic-release-bot@martynus.net"],
    `github-commit 1.0.1 only omits the legacy bot ${role} so GitHub can sign the VERSION commit`
  );
}
const githubPlugin = releaserc.plugins?.find((entry) => Array.isArray(entry) && entry[0] === "@semantic-release/github");
assert.ok(githubPlugin, ".releaserc.json must configure @semantic-release/github");
assert.equal(githubPlugin[1]?.draftRelease, true, "@semantic-release/github must set draftRelease: true");

console.log("release-contract: ok");
