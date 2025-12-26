const { contextBridge, ipcRenderer } = require("electron");

window.addEventListener("DOMContentLoaded", () => {
  console.log("Preload loaded");
});


contextBridge.exposeInMainWorld("api", {
  pickVideo: () => ipcRenderer.invoke("pick-video"),
   getWallpapers: () => ipcRenderer.invoke("get-wallpapers"),
  addWallpaper: (wp) => ipcRenderer.invoke("add-wallpaper", wp),
  setActive: (id) => ipcRenderer.invoke("set-active-wallpaper", id),
   notifyWallpaperChange: (path) =>
    ipcRenderer.send("wallpaper-changed", path),
  onWallpaperChange: (callback) =>
    ipcRenderer.on("set-wallpaper", (_, path) => callback(path))
});