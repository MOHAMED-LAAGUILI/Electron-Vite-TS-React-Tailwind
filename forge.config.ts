import { FusesPlugin } from '@electron-forge/plugin-fuses';
import type { ForgeConfig } from "@electron-forge/shared-types";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as dotenvConfig } from "dotenv";
import { APP_INFO } from "./global/app-info";
import { FuseV1Options, FuseVersion } from '@electron/fuses';

dotenvConfig({
  path: path.resolve(process.cwd(), ".env"),
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config: ForgeConfig = {
  outDir: "release",

  packagerConfig: {
    asar: true,
    prune: true,
    overwrite: true,

    name: APP_INFO.appName,
    executableName: APP_INFO.appName,

    appVersion: APP_INFO.appVersion,
    buildVersion: APP_INFO.appVersion,

    appBundleId: APP_INFO.appName,
    appCategoryType: "public.app-category.productivity",

    darwinDarkModeSupport: true,

    icon: path.join(__dirname, "public", "icons/icon"),

    osxSign: {},

    ignore: [
      /\.agents/,
      /\.github/,
      /\.windsurf/,
      /\.git/,
      /release/,
      /node_modules/,
    ],

    win32metadata: {
      CompanyName: APP_INFO.github.owner,
      FileDescription: `${APP_INFO.appName} - ${APP_INFO.version} - ${APP_INFO.description}`,
      ProductName: APP_INFO.appName,
      OriginalFilename: `${APP_INFO.appName}.exe`,
    },
  },

  makers: [
   {
  name: "@felixrieseberg/electron-forge-maker-nsis",
  platforms: ["win32"],
  config: {
    oneClick: false,

    perMachine: false,

    allowElevation: true,

    allowToChangeInstallationDirectory: true,

    createDesktopShortcut: true,

    createStartMenuShortcut: true,

    shortcutName: APP_INFO.appName,

    runAfterFinish: true,

    menuCategory: APP_INFO.appName,

    installerIcon: path.join(
      __dirname,
      "public",
      "icon.ico",
    ),

    installerHeaderIcon: path.join(
      __dirname,
      "public",
      "icon.ico",
    ),

    uninstallerIcon: path.join(
      __dirname,
      "public",
      "icon.ico",
    ),

    license: path.join(
      __dirname,
      "LICENSE",
    ),

    artifactName:
      "${name}-Setup-${version}-${arch}.${ext}",

    include: path.join(
      __dirname,
      "build",
      "installer.nsh",
    ),

    script: path.join(
      __dirname,
      "build",
      "uninstall.nsh",
    ),
  },
},

    {
      name: "@electron-forge/maker-zip",
      platforms: ["darwin"],
      config: {},
    },

    {
      name: "@electron-forge/maker-dmg",
      platforms: ["darwin"],
      config: {
        format: "ULFO",
      },
    },

    {
      name: "@electron-forge/maker-deb",
      platforms: ["linux"],
      config: {
        options: {
          maintainer: APP_INFO.github.owner,
          homepage: APP_INFO.github.url,
          categories: ["Utility"],
        },
      },
    },

    {
      name: "@forkprince/electron-forge-maker-appimage",
      platforms: ["linux"],
      config: {},
    },
  ],
plugins: [
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
  publishers: [
    {
      name: "@electron-forge/publisher-github",
      config: {
        repository: {
          owner: APP_INFO.github.owner,
          name: APP_INFO.github.repo,
        },

        authToken: APP_INFO.github.token,

        prerelease: false,
        draft: true,
      },
    },
  ],
};

export default config;