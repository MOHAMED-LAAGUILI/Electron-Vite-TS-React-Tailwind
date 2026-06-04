import type { ForgeConfig } from '@electron-forge/shared-types';
import path from 'path';
import { fileURLToPath } from 'url';
import { config as dotenvConfig } from "dotenv";

dotenvConfig({
  path: path.resolve(process.cwd(), ".env"),
});


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    osxSign: {},
    icon: path.join(__dirname, 'public', 'icon.ico'),
    name: `${process.env.APP_NAME}`,
    executableName: `${process.env.APP_NAME}`,
    appBundleId: 'com.electron.myapp',
    appCategoryType: 'public.app-category.productivity',
    ignore: [
      /\.agents/,
      /\.github/,
      /\.windsurf/,
      /\.git/,
      /node_modules/,
      /out/
    ],
    darwinDarkModeSupport: true,
    win32metadata: {
      CompanyName: `${process.env.GITHUB_OWNER}`,
      FileDescription: `${process.env.APP_NAME} - ${process.env.APP_DESCRIPTION}`,
      ProductName: `${process.env.APP_NAME}`,
      OriginalFilename: `${process.env.APP_NAME}.exe`
    }
  },
  makers: [
    {
      name: '@felixrieseberg/electron-forge-maker-nsis',
      platforms: ['win32'],
      config: {
          oneClick: false,
          perMachine: false,
          allowToChangeInstallationDirectory: true,
          createDesktopShortcut: true,
          createStartMenuShortcut: true,
          shortcutName: `${process.env.APP_NAME}`,
          installerIcon: path.join(__dirname, 'public', 'icon.ico'),
          uninstallerIcon: path.join(__dirname, 'public', 'icon.ico'),
          runAfterFinish: true,
          license: path.join(__dirname, 'LICENSE'),
          artifactName: `${process.env.APP_NAME}-Setup-${process.env.APP_VERSION}.exe`
      }
    },

    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
      config: {}
    },
    {
      name: '@electron-forge/maker-dmg',
      platforms: ['darwin'],
      config: {}
    },
    {
      name: '@electron-forge/maker-deb',
      platforms: ['linux'],
      config: {}
    },
   
    {
      name: '@forkprince/electron-forge-maker-appimage',
      platforms: ['linux'],
      config: {}
    },
  ],
   publishers: [
    {
      name: '@electron-forge/publisher-github',
      config: {
        repository: {
          owner: `${process.env.GITHUB_OWNER}`,
          name: `${process.env.GITHUB_REPO}`,
          GithubOptions:{
            token: process.env.GITHUB_TOKEN
          }
        },
      prerelease: false,
      release: true,
      draft: false      
    }
    }
  ]
};

export default config;