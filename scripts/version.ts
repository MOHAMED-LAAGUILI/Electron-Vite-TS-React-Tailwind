/** Version arithmetic for releases. Only plain x.y.z versions are supported. */
export const BUMPS = ["patch", "minor", "major"] as const;
export type Bump = (typeof BUMPS)[number];

function parse(version: string): [number, number, number] {
   const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);
   if (!match) throw new Error(`"${version}" is not an x.y.z version`);
   return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareVersions(a: string, b: string): number {
   const [left, right] = [parse(a), parse(b)];
   return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

export function bumpVersion(version: string, bump: Bump): string {
   const [major, minor, patch] = parse(version);
   if (bump === "major") return `${major + 1}.0.0`;
   if (bump === "minor") return `${major}.${minor + 1}.0`;
   return `${major}.${minor}.${patch + 1}`;
}

/** The highest of the given versions. Ignores tags that are not versions. */
export function highestVersion(versions: string[]): string | undefined {
   return versions
      .filter(version => /^v?\d+\.\d+\.\d+$/.test(version))
      .sort(compareVersions)
      .at(-1);
}
