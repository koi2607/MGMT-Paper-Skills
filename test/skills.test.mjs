import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  PROVIDER_NAME,
  apply,
  createProvider,
  inject,
  name,
  parseSkillFile,
} from "../index.js";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const skillsDir = packageRoot;
const expectedSkills = [
  "mgmt-paper-causal-methods",
  "mgmt-paper-charts",
  "mgmt-paper-data-cleaning",
  "mgmt-paper-diagrams",
  "mgmt-paper-grants",
  "mgmt-paper-journal-figures",
  "mgmt-paper-manuscript-package",
  "mgmt-paper-mixed-methods",
  "mgmt-paper-nsfc",
  "mgmt-paper-project-management",
  "mgmt-paper-publication-figures",
  "mgmt-paper-qualitative",
  "mgmt-paper-reviewer-simulation",
  "mgmt-paper-spss",
  "mgmt-paper-style-benchmark",
  "mgmt-paper-tables",
  "mgmt-paper-writing",
];
const manifest = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8"));

async function skillDirectories() {
  const entries = await readdir(skillsDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && expectedSkills.includes(entry.name))
    .map((entry) => entry.name)
    .sort();
}

test("DSH bundle metadata and provider contract are complete", () => {
  assert.equal(name, "mgmt-paper-skills");
  assert.equal(PROVIDER_NAME, "mgmt-paper-skills");
  assert.deepEqual(inject, ["skills"]);
  assert.equal(typeof apply, "function");
  assert.equal(manifest.name, "dsh-mgmt-paper-skills");
  assert.equal(manifest.dsh.manifestVersion, 1);
  assert.equal(manifest.dsh.bundle.patch, "./cordis.patch.yml");
  for (const entry of ["index.js", "README.md", "cordis.patch.yml", "icon.svg", "locale/*.json", "mgmt-paper-writing"]) {
    assert.ok(manifest.files.includes(entry), `files must ship ${entry}`);
  }
});

test("all 17 packaged skills parse and match their directories", async () => {
  const directories = await skillDirectories();
  assert.equal(directories.length, 17);
  for (const directory of directories) {
    const raw = await readFile(join(skillsDir, directory, "SKILL.md"), "utf8");
    const parsed = parseSkillFile(raw);
    assert.ok(parsed, `${directory}/SKILL.md must parse`);
    assert.equal(parsed.name, directory);
    assert.match(parsed.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(parsed.description.length > 0);
    assert.ok(parsed.content.length > 0);
  }
});

test("provider lists and loads every skill with its resource base", async () => {
  const provider = createProvider();
  const candidates = await provider.list({});
  assert.deepEqual(candidates.map((candidate) => candidate.name), await skillDirectories());
  for (const candidate of candidates) {
    assert.equal(candidate.provider, "mgmt-paper-skills");
    assert.equal(candidate.source, "bundled");
    assert.equal(candidate.rank, 600);
    assert.equal(candidate.resourceBase.kind, "directory");
    assert.equal(candidate.resourceBase.path, join(skillsDir, candidate.name));
    const definition = await provider.get(candidate, {});
    assert.ok(definition);
    assert.equal(definition.name, candidate.name);
    assert.ok(definition.content.length > 0);
  }
});
