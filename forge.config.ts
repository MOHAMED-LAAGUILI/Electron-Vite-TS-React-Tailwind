import type { ForgeConfig } from '@electron-forge/shared-types';

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    osxSign: {},
    icon: 'public/icon.ico',
    name: 'My Electron App',
    executableName: 'my-electron-vite-project',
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
      OriginalFilename: 'MyElectronApp.exe'
    }
  },
  makers: [
    /*
     for normal installer
    {
      name: '@electron-forge/maker-squirrel',
      platforms: ['win32'],
      config: {
        name: 'my-electron-vite-project',
        authors: 'ML',
        icon: 'public/icon.ico'
      }
    },
    */
    {
      // for msi installer

      name: '@felixrieseberg/electron-forge-maker-nsis',
      platforms: ['win32'],
      config: {
        oneClick: false,
        perMachine: false,
        allowToChangeInstallationDirectory: true,
        createDesktopShortcut: true,
        createStartMenuShortcut: true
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