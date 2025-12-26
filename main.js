const { app, ipcMain, BrowserWindow, Menu, dialog, Tray } = require('electron');
const path = require('path');
const fs = require("fs");


let tray;

let wallpaperWindow;
let controlWindow;

function createwallpaperWindow() {
  wallpaperWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    frame: false,
    fullscreen: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true
    }
  });

  wallpaperWindow.setMenu(null);
  wallpaperWindow.loadFile(
    path.join(__dirname, "renderer", "wallpaper.html")
  );

  // 🔥 IMPORTANT: re-apply wallpaper when renderer is ready
  wallpaperWindow.webContents.on("did-finish-load", () => {
    const config = loadConfig();
    const wp = config.wallpapers.find(w => w.id === config.activeId);
    if (wp) {
      wallpaperWindow.webContents.send("set-wallpaper", wp);
    }
  });

  wallpaperWindow.on("closed", () => {
    wallpaperWindow = null;
  });
}


function createcontrolWindow() {

    if (controlWindow) {
        controlWindow.focus();
        return;
    }

    controlWindow = new BrowserWindow({
        width: 800,
        height: 600,
        frame: true,
        fullscreen: false,
        resizable: false,
        alwaysOnTop: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
        }
    });

    controlWindow.loadFile(path.join(__dirname, 'renderer', 'control.html'));
    controlWindow.on("closed", () => {
        controlWindow = null;
    });

}

const dataFile = () =>
    path.join(app.getPath("userData"), "config.json");

function loadConfig() {
  if (!fs.existsSync(dataFile())) {
    return { wallpapers: [], activeId: null };
  }

  const raw = JSON.parse(fs.readFileSync(dataFile()));

  // 🔥 MIGRATION / SAFETY
  return {
    wallpapers: Array.isArray(raw.wallpapers) ? raw.wallpapers : [],
    activeId: raw.activeId ?? null
  };
}


function saveConfig(config) {
    fs.writeFileSync(dataFile(), JSON.stringify(config, null, 2));
}

app.whenReady().then(() => {

    createwallpaperWindow();
    // createTray();
    // createwindow();

    tray = new Tray(path.join(__dirname, "assets", "tray.png"));
    const trayMenu = Menu.buildFromTemplate([
        {
            label: 'Open Settings',
            click: () => createcontrolWindow()
        },
        {
            label: 'Stop Wallpaper',
            click: () => {
                if (wallpaperWindow) wallpaperWindow.hide();
            }
        },
        {
            label: 'Start Wallpaper',
            click: () => {
                if (wallpaperWindow) wallpaperWindow.show();
            }
        },
        {
            label: 'Quit',
            click: () => {
                app.isQuiting = true;
                app.quit();
            }
        }
    ]);


    tray.setToolTip('Aura Electron Wallpaper');
    tray.setContextMenu(trayMenu);

})

ipcMain.handle('pick-video', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [{ name: 'Videos', extensions: ['mp4', 'webm'] }]
    });

    if (result.canceled) {
        return null;
    }

    return result.filePaths[0];


})

ipcMain.handle("get-wallpapers", () => {
    return loadConfig();
});

ipcMain.handle("add-wallpaper", (_, wallpaper) => {
    const config = loadConfig();
    config.wallpapers.push(wallpaper);
    saveConfig(config);
    return config;
});

ipcMain.handle("set-active-wallpaper", (_, id) => {
    const config = loadConfig();
    config.activeId = id;
    saveConfig(config);

    const wp = config.wallpapers.find(w => w.id === id);
    if (wp && wallpaperWindow) {
        wallpaperWindow.webContents.send("set-wallpaper", wp);
    }
});


ipcMain.on("wallpaper-changed", (_, filePath) => {
    if (wallpaperWindow) {
        wallpaperWindow.webContents.send("set-wallpaper", filePath);
    }
});



app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});