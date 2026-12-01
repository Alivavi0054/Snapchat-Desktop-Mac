'use strict';

const { app, BrowserWindow, Menu, ipcMain, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { isSnapchatUrl, isExternalWebUrl } = require('./url-policy');

const HOME_URL = 'https://web.snapchat.com/';
const errorPage = path.join(__dirname, 'offline.html');
const errorPageUrl = pathToFileURL(errorPage).href;
let mainWindow;

function openExternal(url) {
  if (isExternalWebUrl(url)) {
    shell.openExternal(url).catch((error) => console.error('Could not open link:', error));
  }
}

function configureWebContents(contents) {
  const handleNavigation = (event, url) => {
    if (!isSnapchatUrl(url)) {
      event.preventDefault();
      openExternal(url);
    }
  };
  contents.on('will-navigate', handleNavigation);
  contents.on('will-redirect', handleNavigation);
  contents.setWindowOpenHandler(({ url }) => {
    if (isSnapchatUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
        }
      };
    }
    openExternal(url);
    return { action: 'deny' };
  });
}

function loadHome() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.loadURL(HOME_URL).catch((error) => console.error('Could not load Snapchat:', error));
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 700,
    minHeight: 500,
    title: 'Snapchat Desktop',
    backgroundColor: '#fffc00',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  mainWindow.webContents.on('did-fail-load', (_event, code, description, url, isMainFrame) => {
    if (isMainFrame && code !== -3 && isSnapchatUrl(url)) {
      console.error(`Could not load ${url}: ${description} (${code})`);
      const failedWindow = mainWindow;
      setImmediate(() => {
        if (failedWindow && !failedWindow.isDestroyed()) {
          failedWindow.loadFile(errorPage).catch((error) => console.error('Could not show error page:', error));
        }
      });
    }
  });
  mainWindow.on('closed', () => { mainWindow = undefined; });
  loadHome();
}

app.on('web-contents-created', (_event, contents) => configureWebContents(contents));

app.whenReady().then(() => {
  const allowedPermission = (permission, origin) =>
    isSnapchatUrl(origin) && (permission === 'media' || permission === 'notifications');
  session.defaultSession.setPermissionCheckHandler((_contents, permission, origin) =>
    allowedPermission(permission, origin));
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    callback(allowedPermission(permission, details.requestingUrl || contents.getURL()));
  });
  ipcMain.on('retry-home', (event) => {
    if (mainWindow && event.sender === mainWindow.webContents &&
        event.senderFrame === mainWindow.webContents.mainFrame &&
        event.senderFrame.url === errorPageUrl) {
      loadHome();
    }
  });
  const template = [
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    {
      label: 'Navigation',
      submenu: [
        { label: 'Home', accelerator: 'CmdOrCtrl+Shift+H', click: loadHome },
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { label: 'Back', accelerator: 'Alt+Left', click: () => {
          const history = BrowserWindow.getFocusedWindow()?.webContents.navigationHistory;
          if (history?.canGoBack()) history.goBack();
        } },
        { label: 'Forward', accelerator: 'Alt+Right', click: () => {
          const history = BrowserWindow.getFocusedWindow()?.webContents.navigationHistory;
          if (history?.canGoForward()) history.goForward();
        } }
      ]
    },
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}).catch((error) => {
  console.error('Could not start Snapchat Desktop:', error);
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
