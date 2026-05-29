import type { ForgeConfig } from '@electron-forge/shared-types';

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    osxSign: {},
    icon: 'public/icon.ico',
    name: 'My Electron App',
    executableName: 'my-electron-app',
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
    {
      name: '@electron-forge/maker-squirrel',
      platforms: ['win32'],
      config: {
        name: 'my-electron-app',
        authors: 'ML',
        icon: 'public/icon.ico'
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