import type { ForgeConfig } from '@electron-forge/shared-types';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    osxSign: {},
    icon: path.join(__dirname, 'public', 'icon.ico'),
    name: 'My Electron App',
    executableName: 'My Electron App',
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
      CompanyName: 'ML',
      FileDescription: 'My Electron App',
      ProductName: 'My Electron App',
      OriginalFilename: 'My Electron App.exe'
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
          productName: "My Electron App",
          shortcutName: '${productName}',
          artifactName: "${productName}-Setup-${version}-${arch}.${ext}",

          installerIcon: path.join(__dirname, 'public', 'icon.ico'),
          uninstallerIcon: path.join(__dirname, 'public', 'icon.ico'),
          runAfterFinish: true,
          license: path.join(__dirname, 'LICENSE'),
          /*
            codesigning: {
          certificateFile?: "string";
          certificatePassword?: "string";
        },
        updater: {
					url: "https://s3-us-west-2.amazonaws.com/my-bucket",
					updaterCacheDirName: "my-updater",
          channel: "latest",
          publisherName: "My Company, Inc."
				},
        */
      }
    },

    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
      config: {}
    },
    {
      name: '@electron-forge/maker-deb',
      platforms: ['linux'],
      config: {}
    },
    {
      name: '@electron-forge/maker-rpm',
      platforms: ['linux'],
      config: {}
    },
  ],
   publishers: [
    {
      name: '@electron-forge/publisher-github',
      config: {
        repository: {
          owner: 'MOHAMED-LAAGUILI',
          name: 'Electron-Vite-TS-React-Tailwind'
        },
        prerelease: true
      }
    }
  ]
};

export default config;