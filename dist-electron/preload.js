"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  getColors: () => electron.ipcRenderer.invoke("get-colors"),
  getSettings: () => electron.ipcRenderer.invoke("get-settings"),
  saveColors: (colors) => electron.ipcRenderer.send("save-colors", colors),
  deleteColor: (hex, timestamp) => electron.ipcRenderer.send("delete-color", hex, timestamp),
  clearColors: () => electron.ipcRenderer.send("clear-colors"),
  startPicker: () => electron.ipcRenderer.send("start-picker"),
  copyToClipboard: (text) => electron.ipcRenderer.send("copy-to-clipboard", text),
  updateSettings: (settings) => electron.ipcRenderer.send("update-settings", settings),
  showWindow: () => electron.ipcRenderer.send("show-window"),
  hideWindow: () => electron.ipcRenderer.send("hide-window"),
  quitApp: () => electron.ipcRenderer.send("quit-app"),
  onColorAdded: (callback) => {
    electron.ipcRenderer.on("color-added", (_e, color) => callback(color));
  },
  onColorCopied: (callback) => {
    electron.ipcRenderer.on("color-copied", (_e, text) => callback(text));
  },
  onPixelColorUpdate: (callback) => {
    electron.ipcRenderer.on("pixel-color-update", (_e, color) => callback(color));
  },
  onSettingsUpdated: (callback) => {
    electron.ipcRenderer.on("settings-updated", (_e, settings) => callback(settings));
  },
  onCaptureScreen: (callback) => {
    electron.ipcRenderer.on("capture-screen", (_e, imageData, width, height) => callback(imageData, width, height));
  },
  updatePixelColor: (r, g, b, hex) => {
    electron.ipcRenderer.send("update-pixel-color", r, g, b, hex);
  },
  colorPicked: (hex, r, g, b) => {
    electron.ipcRenderer.send("color-picked", hex, r, g, b);
  },
  cancelPicker: () => electron.ipcRenderer.send("cancel-picker")
});
