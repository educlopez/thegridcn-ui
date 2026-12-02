import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getChangelogLastModified } from "./changelog-last-modified";

describe("getChangelogLastModified", () => {
  it("uses the committer date of the current revision", () => {
    const expected = execFileSync(
      "git",
      ["show", "-s", "--format=%cI", "HEAD"],
      {
        encoding: "utf8",
      }
    ).trim();
    expect(getChangelogLastModified()).toBe(expected);
  });

  it("omits a date when there is no project history", () => {
    const empty = mkdtempSync(join(tmpdir(), "grid-changelog-"));
    try {
      expect(getChangelogLastModified(empty)).toBeUndefined();
    } finally {
      rmSync(empty, { recursive: true });
    }
  });
});
