import { execFileSync } from "node:child_process";

const GIT_DATE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;

/** The changelog is built from git log starting at HEAD, even in a shallow clone. */
export function getChangelogLastModified(
  cwd = process.cwd()
): string | undefined {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cI", "HEAD"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 2000,
    }).trim();
    return GIT_DATE.test(date) && Number.isFinite(Date.parse(date))
      ? date
      : undefined;
  } catch {
    return undefined;
  }
}
