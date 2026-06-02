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
      config: {
        icon: path.join(__dirname, 'public', 'icon.icns'),
        name: `${process.env.APP_NAME}`,
        packageName: 'my-electron-app',
        background: path.join(__dirname, 'public', 'background.png'),
        extendInfo: {
          NSDocumentsFolderUsageDescription: `${process.env.APP_NAME} uses your documents folder to save your files.`,
          NSDownloadsFolderUsageDescription: `${process.env.APP_NAME} uses your downloads folder to save downloaded files.`,
          NSCameraUsageDescription: `${process.env.APP_NAME} uses your camera for video calls.`,
          NSMicrophoneUsageDescription: `${process.env.APP_NAME} uses your microphone for audio calls.`,
          NSLocationUsageDescription: `${process.env.APP_NAME} uses your location for location-based features.`
        }
      }
    },
    {
      name: '@electron-forge/maker-dmg',
      platforms: ['darwin'],
      config: {
        format: 'ULFO',
        background: path.join(__dirname, 'public', 'background.png'),
        icon: path.join(__dirname, 'public', 'icon.icns'),
        iconSize: 160,
        contents: [
          {
            x: 180,
            y: 170
          },
          {
            x: 480,
            y: 170,
            type: 'link',
            path: '/Applications'
          }
        ],
        window: {
          width: 680,
          height: 480
        }
      }
    },
    {
      name: '@electron-forge/maker-deb',
      platforms: ['linux'],
      config: {
        options: {
          maintainer: 'ML',
          homepage: `https://github.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`,
          icon: path.join(__dirname, 'public', 'icon.png'),
          categories: [
            'Utility',
            'Development'
          ],
          description: `${process.env.APP_NAME} - ${process.env.APP_DESCRIPTION}`
        }
      }
    },
   
    {
      name: '@forkprince/electron-forge-maker-appimage',
      platforms: ['linux'],
      config: {
        options: {
          homepage: `https://github.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`,
          icon: path.join(__dirname, 'public', 'icon.png'),
          categories: [
            'Utility',
            'Development'
          ],
          description: `${process.env.APP_NAME} - ${process.env.APP_DESCRIPTION}`
        }
      }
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
        prerelease: true
      }
    }
  ]
};

export default config;