// main.cjs
const { app, BrowserWindow, ipcMain } = require('electron');
// UBAH JADI INI:
const serveLib = require('electron-serve');
const serve = serveLib.default || serveLib;
const path = require('path');

const appServe = app.isPackaged ? serve({ directory: 'out' }) : null;

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      // Pastikan preload.cjs ada di folder yang sama
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.setMenu(null);

  if (app.isPackaged) {
    appServe(win).then(() => {
      win.loadURL('app://-');
    });
  } else {
    win.loadURL('http://localhost:3001');
    win.webContents.on('did-fail-load', (e, code, desc) => {
      win.loadURL('http://localhost:3001');
    });
  }
};

app.on('ready', () => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// --- IPC Handlers (Backend Logic) ---

// Contoh handler tombol close
ipcMain.on('app:close', () => {
  app.quit();
});

// Contoh handler tombol minimize
ipcMain.on('app:minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win.minimize();
});