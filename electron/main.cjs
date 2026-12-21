/* eslint-disable @typescript-eslint/no-require-imports */
const { app, BrowserWindow, ipcMain, Menu, shell } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const port = Number(process.env.ASTERIA_PORT || 4317);
let server = null;
let window = null;

Menu.setApplicationMenu(null);

ipcMain.handle("window:minimize", () => window?.minimize());
ipcMain.handle("window:maximize", () => {
  if (!window) return;
  if (window.isMaximized()) window.unmaximize();
  else window.maximize();
});
ipcMain.handle("window:close", () => window?.close());

function appRoot() {
  return app.isPackaged ? path.join(process.resourcesPath, "app") : app.getAppPath();
}

function waitForServer(attempt = 0) {
  const request = http.get({ hostname: "127.0.0.1", port, path: "/api/health", timeout: 1000 }, (response) => {
    response.resume();
    if (response.statusCode && response.statusCode < 500) createWindow();
    else retry(attempt);
  });
  request.on("timeout", () => request.destroy());
  request.on("error", () => retry(attempt));
}

function retry(attempt) {
  if (attempt > 60) {
    app.quit();
    return;
  }
  setTimeout(() => waitForServer(attempt + 1), 250);
}

function startServer() {
  const root = appRoot();
  const userData = app.getPath("userData");
  const dataDir = path.join(userData, "Asteria");
  fs.mkdirSync(path.join(dataDir, "media"), { recursive: true });
  const environment = {
    ...process.env,
    ELECTRON_RUN_AS_NODE: "1",
    PORT: String(port),
    DATABASE_URL: path.join(dataDir, "local.db"),
    MEDIA_ROOT: path.join(dataDir, "media"),
  };
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  server = spawn(process.execPath, [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: root,
    env: environment,
    stdio: "ignore",
  });
  server.on("exit", () => {
    if (!app.isQuiting) app.quit();
  });
  waitForServer();
}

function createWindow() {
  if (window) {
    window.focus();
    return;
  }
  window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    frame: false,
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "hidden",
    autoHideMenuBar: true,
    backgroundColor: "#0c0c11",
    icon: path.join(appRoot(), "public", "asteria-app-icon.png"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(appRoot(), "electron", "preload.cjs"),
    },
  });
  window.loadURL(`http://127.0.0.1:${port}`);
  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
  window.on("closed", () => { window = null; });
}

app.whenReady().then(startServer);
app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => { app.isQuiting = true; if (server) server.kill(); });
