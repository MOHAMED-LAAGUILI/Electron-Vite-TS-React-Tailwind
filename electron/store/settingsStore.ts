import Store from "electron-store";

const store = new Store({
   name: "settings",
});

export const settingsStore = {
   getLanguage: (): string => {
      return store.get("language", "en") as string;
   },
   setLanguage: (lng: string): void => {
      store.set("language", lng);
   },
};

export default settingsStore;
