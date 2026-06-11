import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
// Do not import settingsStore in renderer (node-only). Use the preload bridge instead.

// Load locale JSON files at build time so packaged apps can access them
// Use `query: '?json'` (replacement for deprecated `as: 'json'`)
// Target the `src/locales` folder so translations can be imported in JS.
const modules = import.meta.glob('/src/locales/*/translation.json', { query: '?json', eager: true }) as Record<string, any>;

const resources: Record<string, { translation: Record<string, string> }> = {};
for (const p in modules) {
   const match = p.match(/\/src\/locales\/([^\/]+)\/translation.json$/);
   if (!match) continue;
   const lng = match[1];
   const m = modules[p];
   resources[lng] = { translation: (m && (m.default ?? m)) };
}

i18n
   .use(initReactI18next)
   .use(LanguageDetector)
   .init({
      resources,
      fallbackLng: 'en',
      lng: undefined,
      debug: true,
      interpolation: { escapeValue: false },
   });

// After init, ask main process for stored language and apply it.
if (typeof window !== 'undefined' && (window as any).translationAPI?.getLanguage) {
   (window as any).translationAPI.getLanguage().then((lng: string) => {
      if (lng && lng !== i18n.language) {
         i18n.changeLanguage(lng);
      }
   }).catch(() => {});
}

export default i18n;
