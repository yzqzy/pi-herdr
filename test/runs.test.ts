/**
 * Regression tests for the v2.0.4/v2.0.5 per-project active-run pointer
 * (src/runs.ts). The upstream 2.0.3 tarball shipped without its test suite;
 * these cover the patched behavior only. Run: npm test
 */
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, describe, it } from "node:test";

import {
  activePath,
  createRun,
  getActiveRun,
  requireActiveOrRef,
  setActiveRun,
} from "../src/runs.ts";

const repoCwd = process.cwd();

function freshRoot(): string {
  return mkdtempSync(join(tmpdir(), "pi-herdr-test-"));
}

function pointerName(): string {
  return basename(activePath(join(tmpdir(), "nonexistent-store")));
}

before(() => {
  mkdirSync(join(tmpdir(), "pi-herdr-test-a"), { recursive: true });
  mkdirSync(join(tmpdir(), "pi-herdr-test-b"), { recursive: true });
});

after(() => {
  process.chdir(repoCwd);
  for (const dir of ["pi-herdr-test-a", "pi-herdr-test-b"]) {
    rmSync(join(tmpdir(), dir), { recursive: true, force: true });
  }
});

describe("per-project active-run pointer", () => {
  it("isolates projects sharing one store", () => {
    const store = freshRoot();
    process.chdir(join(tmpdir(), "pi-herdr-test-a"));
    const a = createRun(store, "alpha", "goal a");

    process.chdir(join(tmpdir(), "pi-herdr-test-b"));
    assert.equal(getActiveRun(store), null, "B must not see A's active run");
    assert.throws(
      () => requireActiveOrRef(store),
      /No active run for this project/,
      "B default spawn must be blocked with guidance",
    );

    setActiveRun(store, a.runId);
    assert.equal(getActiveRun(store), a.runId, "B can adopt A's run explicitly");

    const b = createRun(store, "beta", "goal b");
    assert.equal(getActiveRun(store), b.runId, "B's pointer follows B's own run");

    process.chdir(join(tmpdir(), "pi-herdr-test-a"));
    assert.equal(getActiveRun(store), a.runId, "A's pointer untouched by B");
    rmSync(store, { recursive: true, force: true });
  });

  it("records cwd in run meta", () => {
    const store = freshRoot();
    process.chdir(join(tmpdir(), "pi-herdr-test-a"));
    const { runDir } = createRun(store, "meta-check");
    const meta = JSON.parse(readFileSync(join(runDir, "meta.json"), "utf8"));
    assert.equal(meta.cwd, process.cwd());
    rmSync(store, { recursive: true, force: true });
  });

  it("ignores the legacy global .active file", () => {
    const store = freshRoot();
    process.chdir(join(tmpdir(), "pi-herdr-test-a"));
    const { runId } = createRun(store, "legacy");
    mkdirSync(join(store, "runs"), { recursive: true });
    writeFileSync(join(store, "runs", ".active"), `${runId}\n`);

    process.chdir(join(tmpdir(), "pi-herdr-test-b"));
    assert.equal(getActiveRun(store), null, "legacy pointer must not leak");
    rmSync(store, { recursive: true, force: true });
  });
});

describe("projectKey", () => {
  it("is stable per cwd and distinct across cwds", () => {
    const store = freshRoot();
    process.chdir(join(tmpdir(), "pi-herdr-test-a"));
    const nameA = pointerName();
    assert.equal(pointerName(), nameA, "same cwd → same pointer name");

    process.chdir(join(tmpdir(), "pi-herdr-test-b"));
    const nameB = pointerName();
    assert.notEqual(nameB, nameA, "different cwd → different pointer name");
    assert.match(nameA, /^\.active\..+-[0-9a-z]+$/, "pointer name shape");
    rmSync(store, { recursive: true, force: true });
  });

  it("keeps long and unicode paths distinct", () => {
    const store = freshRoot();
    const longA = join(tmpdir(), "pi-herdr-test-a", "x".repeat(60));
    const longB = join(tmpdir(), "pi-herdr-test-a", "y".repeat(60));
    const uniA = join(tmpdir(), "pi-herdr-test-a", "项目甲");
    const uniB = join(tmpdir(), "pi-herdr-test-a", "项目乙");
    mkdirSync(longA, { recursive: true });
    mkdirSync(longB, { recursive: true });
    mkdirSync(uniA, { recursive: true });
    mkdirSync(uniB, { recursive: true });

    const seen = new Set<string>();
    for (const dir of [longA, longB, uniA, uniB]) {
      process.chdir(dir);
      const name = pointerName();
      assert.ok(!seen.has(name), `distinct pointer for ${dir}`);
      seen.add(name);
    }
    process.chdir(repoCwd);
    rmSync(store, { recursive: true, force: true });
  });
});
