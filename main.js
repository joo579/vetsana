// VETSANA — programme de bureau (Electron) avec mises à jour automatiques
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

const dataFile = () => path.join(app.getPath('userData'), 'vetsana-donnees.json');
let win;
const send = (msg) => { if (win && !win.isDestroyed()) win.webContents.send('upd:status', msg); };

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1200, minHeight: 760,
    frame: false, backgroundColor: '#0A1528', title: 'VETSANA',
    icon: path.join(__dirname, 'build', 'icon.png'), show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

// Mises à jour : vérification au démarrage, toutes les 5 minutes,
// et quand on revient sur la fenêtre (programme installé uniquement)
let lastCheck = 0, ready = false;
function checkUpdates(force) {
  if (!app.isPackaged || ready) return Promise.resolve();
  if (!force && Date.now() - lastCheck < 60 * 1000) return Promise.resolve();
  lastCheck = Date.now();
  return autoUpdater.checkForUpdates().catch(() => send({ state: 'error' }));
}
function setupUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (i) => send({ state: 'downloading', version: i.version, percent: 0 }));
  autoUpdater.on('download-progress', (p) => send({ state: 'downloading', percent: Math.round(p.percent) }));
  autoUpdater.on('update-not-available', () => send({ state: 'none' }));
  autoUpdater.on('update-downloaded', (i) => { ready = true; send({ state: 'ready', version: i.version }); });
  autoUpdater.on('error', () => send({ state: 'error' }));
  setTimeout(() => checkUpdates(true), 4000);
  setInterval(() => checkUpdates(true), 5 * 60 * 1000);
  app.on('browser-window-focus', () => checkUpdates(false));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    setupUpdates();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
}
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('win:min', () => win && win.minimize());
ipcMain.handle('win:max', () => { if (!win) return; win.isMaximized() ? win.unmaximize() : win.maximize(); });
ipcMain.handle('win:close', () => win && win.close());
ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('upd:install', () => autoUpdater.quitAndInstall(true, true));
ipcMain.handle('upd:check', () => { if (!app.isPackaged) { send({ state: 'dev' }); return; } send({ state: 'checking' }); return checkUpdates(true); });

ipcMain.handle('data:load', () => {
  try { return JSON.parse(fs.readFileSync(dataFile(), 'utf8')); } catch { return null; }
});
ipcMain.handle('data:save', (_e, data) => {
  const file = dataFile(), tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data));
  if (fs.existsSync(file)) fs.copyFileSync(file, file + '.bak');
  fs.renameSync(tmp, file);
  return true;
});
