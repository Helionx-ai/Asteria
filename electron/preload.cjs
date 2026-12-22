/* eslint-disable @typescript-eslint/no-require-imports */
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("asteriaDesktop", {
  isElectron: true,
  platform: process.platform,
  minimize: () => ipcRenderer.invoke("window:minimize"),
  maximize: () => ipcRenderer.invoke("window:maximize"),
  close: () => ipcRenderer.invoke("window:close"),
  updater: {
    check: () => ipcRenderer.invoke("updater:check"),
    download: () => ipcRenderer.invoke("updater:download"),
    install: () => ipcRenderer.invoke("updater:install"),
    on: (channel, listener) => {
      const allowed = new Set(["updater:available", "updater:not-available", "updater:downloaded", "updater:progress", "updater:error"]);
      if (!allowed.has(channel)) return;
      ipcRenderer.on(channel, (_event, payload) => listener(payload));
    },
  },
});
