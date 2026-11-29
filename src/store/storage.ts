import type { WebStorage } from "redux-persist";

export const persistStorage: WebStorage = {
  getItem: (key) => {
    try {
      return Promise.resolve(localStorage.getItem(key));
    } catch {
      return Promise.resolve(null);
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
    return Promise.resolve();
  },
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch {}
    return Promise.resolve();
  },
};
