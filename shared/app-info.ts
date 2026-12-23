import packageJson from "../package.json" with { type: "json" };

export const APP_INFO = {
   author: packageJson.author,
   description: packageJson.description,
   homepage: packageJson.homepage,
   license: packageJson.license,
   name: packageJson.appName,
   version: packageJson.version,
} as const;
