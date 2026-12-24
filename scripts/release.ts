/**
 * Starts a release: raises the version in package.json, commits it and pushes it to main.
 * The release workflow on GitHub then builds the installer and publishes it.
 *
 * Usage: bun run release [patch|minor|major] [--dry-run] [--allow-unmerged]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { BUMPS, type Bump, bumpVersion, highestVersion } from "./version";

const PACKAGE_FILE = "package.json";
/** Its download link contains the version. */
const README_FILE = "README.md";

const read = (command: string, ...args: string[]) => execFileSync(command, args, { encoding: "utf8" }).trim();
const run = (command: string, ...args: string[]) => execFileSync(command, args, { stdio: "inherit" });

function fail(message: string): never {
   console.error(message);
   process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const bump = (args.find(arg => !arg.startsWith("--")) ?? "patch") as Bump;
if (!BUMPS.includes(bump)) fail(`Unknown release type "${bump}". Use ${BUMPS.join(", ")}.`);

const source = fs.readFileSync(PACKAGE_FILE, "utf8");
const { version: current } = JSON.parse(source) as { version: string };
const released: string[] = JSON.parse(read("gh", "release", "list", "--limit", "100", "--json", "tagName", "--jq", "[.[].tagName]"));
// An installed app only updates to a higher version, so build on whichever is ahead.
const next = bumpVersion(highestVersion([current, ...released]) ?? current, bump);

if (dryRun) {
   console.log(`Would release ${next} (package.json has ${current}, latest release is ${highestVersion(released) ?? "none"}).`);
   process.exit(0);
}

if (read("git", "branch", "--show-current") !== "main") fail("Releases are made from main. Merge your branch and switch to main first.");
if (read("git", "status", "--porcelain")) fail("Commit or stash your changes first.");
run("git", "fetch", "origin", "main");
if (read("git", "rev-list", "HEAD..origin/main")) fail("main is behind GitHub. Run git pull first.");
// Work left on a branch would be missing from the installed app after the update.
const unmerged = read("git", "branch", "--no-merged", "HEAD", "--format=%(refname:short)");
if (unmerged && !args.includes("--allow-unmerged"))
   fail(
      `These branches have changes that the release would miss:\n${unmerged}\nMerge them first, or add --allow-unmerged to leave them out.`
   );
run("bun", "run", "check");

fs.writeFileSync(PACKAGE_FILE, source.replace(`"version": "${current}"`, `"version": "${next}"`));
const readme = fs.readFileSync(README_FILE, "utf8");
fs.writeFileSync(README_FILE, readme.replaceAll(/\/v[\d.]+\/(.+-setup-)[\d.]+\.exe/g, `/v${next}/$1${next}.exe`));
run("git", "commit", "--message", `Release v${next}`, PACKAGE_FILE, README_FILE);
run("git", "push", "origin", "main");
console.log(`\nPushed v${next}. GitHub builds and publishes it now; follow along with: gh run watch`);
