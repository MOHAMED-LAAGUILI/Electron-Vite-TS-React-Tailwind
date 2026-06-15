import packageJson from "../package.json";

export const APP_INFO = {
   // Package.json info
   version: packageJson.version,
   description: packageJson.description,
   appName: packageJson.appName,
   appVersion: packageJson.version,

   // GitHub info from env
   github: {
      owner: packageJson.repository.owner,
      repo: packageJson.repository.repo,
      token: import.meta.env.VITE_GITHUB_TOKEN,
      // Constructed GitHub URL
      url: packageJson.repository?.url,
   },
} as const;

export type AppInfo = typeof APP_INFO;
