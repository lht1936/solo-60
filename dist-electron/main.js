"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const electron = require("electron");
const node_url = require("node:url");
const path = require("node:path");
const Store = require("electron-store");
var _documentCurrentScript = typeof document !== "undefined" ? document.currentScript : null;
let isAppQuiting = false;
const __dirname$1 = path.dirname(node_url.fileURLToPath(typeof document === "undefined" ? require("url").pathToFileURL(__filename).href : _documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === "SCRIPT" && _documentCurrentScript.src || new URL("main.js", document.baseURI).href));
process.env.APP_ROOT = path.join(__dirname$1, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
const store = new Store({
  defaults: {
    colors: [],
    settings: {
      autoCopy: true,
      copyFormat: "hex",
      shortcut: "Command+Shift+C"
    }
  }
});
let mainWindow = null;
let pickerWindow = null;
let tray = null;
let isPicking = false;
function createTray() {
  const iconPath = path.join(process.env.VITE_PUBLIC, "icon.png");
  const trayIcon = electron.nativeImage.createFromPath(iconPath).resize({ width: 18, height: 18 });
  tray = new electron.Tray(trayIcon);
  tray.setToolTip("ColorPicker Pro");
  const contextMenu = electron.Menu.buildFromTemplate([
    {
      label: "开始取色",
      accelerator: store.get("settings").shortcut,
      click: () => startColorPicker()
    },
    { type: "separator" },
    {
      label: "显示面板",
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        }
      }
    },
    { type: "separator" },
    {
      label: "自动复制",
      type: "checkbox",
      checked: store.get("settings").autoCopy,
      click: (menuItem) => {
        const settings = store.get("settings");
        settings.autoCopy = menuItem.checked;
        store.set("settings", settings);
        mainWindow == null ? void 0 : mainWindow.webContents.send("settings-updated", settings);
      }
    },
    {
      label: "复制格式",
      submenu: [
        {
          label: "HEX",
          type: "radio",
          checked: store.get("settings").copyFormat === "hex",
          click: () => updateCopyFormat("hex")
        },
        {
          label: "RGB",
          type: "radio",
          checked: store.get("settings").copyFormat === "rgb",
          click: () => updateCopyFormat("rgb")
        },
        {
          label: "HSL",
          type: "radio",
          checked: store.get("settings").copyFormat === "hsl",
          click: () => updateCopyFormat("hsl")
        }
      ]
    },
    { type: "separator" },
    {
      label: "退出",
      accelerator: "Command+Q",
      click: () => {
        electron.app.quit();
      }
    }
  ]);
  tray.setContextMenu(contextMenu);
  tray.on("click", () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
      }
    }
  });
}
function updateCopyFormat(format) {
  const settings = store.get("settings");
  settings.copyFormat = format;
  store.set("settings", settings);
  mainWindow == null ? void 0 : mainWindow.webContents.send("settings-updated", settings);
}
function createMainWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 420,
    height: 560,
    show: false,
    frame: false,
    transparent: true,
    vibrancy: "under-window",
    visualEffectState: "active",
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname$1, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
  mainWindow.on("close", (e) => {
    if (!isAppQuiting) {
      e.preventDefault();
      mainWindow == null ? void 0 : mainWindow.hide();
    }
  });
  mainWindow.on("blur", () => {
    mainWindow == null ? void 0 : mainWindow.hide();
  });
}
function positionWindowNearTray() {
  if (!mainWindow || !tray) return;
  const trayBounds = tray.getBounds();
  const windowBounds = mainWindow.getBounds();
  const primaryDisplay = electron.screen.getPrimaryDisplay();
  const { x: screenX, width: screenWidth } = primaryDisplay.bounds;
  let x = Math.round(trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2);
  x = Math.max(screenX + 10, Math.min(x, screenX + screenWidth - windowBounds.width - 10));
  const y = trayBounds.y + trayBounds.height + 5;
  mainWindow.setPosition(x, y, false);
}
function startColorPicker() {
  if (isPicking) return;
  isPicking = true;
  const displays = electron.screen.getAllDisplays();
  const totalWidth = displays.reduce((w, d) => w + d.bounds.width, 0);
  const totalHeight = displays.reduce((h, d) => Math.max(h, d.bounds.height), 0);
  pickerWindow = new electron.BrowserWindow({
    x: 0,
    y: 0,
    width: totalWidth,
    height: totalHeight,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    resizable: false,
    movable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname$1, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false
    }
  });
  pickerWindow.setIgnoreMouseEvents(false);
  pickerWindow.setAlwaysOnTop(true, "screen-saver");
  pickerWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  const pickerHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body {
          width: 100%;
          height: 100%;
          overflow: hidden;
          cursor: crosshair;
          background: transparent;
        }
        #canvas {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
        }
        #loading {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #fff;
          font-family: -apple-system, system-ui, sans-serif;
          font-size: 14px;
          background: rgba(0,0,0,0.7);
          padding: 12px 24px;
          border-radius: 8px;
          z-index: 9999;
        }
        #magnifier {
          position: fixed;
          width: 140px;
          height: 140px;
          border: 2px solid #fff;
          border-radius: 8px;
          background: rgba(0,0,0,0.85);
          pointer-events: none;
          z-index: 1000;
          display: none;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
          backdrop-filter: blur(4px);
        }
        #magnifier-canvas {
          width: 100%;
          height: 100px;
          border-radius: 6px 6px 0 0;
          image-rendering: pixelated;
          image-rendering: crisp-edges;
        }
        #color-info {
          padding: 6px 8px;
          background: rgba(0,0,0,0.95);
          color: #fff;
          font-family: -apple-system, system-ui, sans-serif;
          font-size: 11px;
          text-align: center;
          border-radius: 0 0 6px 6px;
        }
        #crosshair {
          position: fixed;
          width: 20px;
          height: 20px;
          pointer-events: none;
          z-index: 1001;
          display: none;
        }
        #crosshair::before, #crosshair::after {
          content: '';
          position: absolute;
          background: rgba(255,255,255,0.9);
          box-shadow: 0 0 2px rgba(0,0,0,0.5);
        }
        #crosshair::before {
          top: 50%;
          left: 0;
          width: 100%;
          height: 1px;
          transform: translateY(-50%);
        }
        #crosshair::after {
          left: 50%;
          top: 0;
          width: 1px;
          height: 100%;
          transform: translateX(-50%);
        }
      </style>
    </head>
    <body>
      <div id="loading">正在捕获屏幕...</div>
      <canvas id="canvas"></canvas>
      <div id="magnifier">
        <canvas id="magnifier-canvas" width="140" height="100"></canvas>
        <div id="color-info">HEX: #FFFFFF</div>
      </div>
      <div id="crosshair"></div>
      <script>
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const magnifier = document.getElementById('magnifier');
        const magnifierCanvas = document.getElementById('magnifier-canvas');
        const magnifierCtx = magnifierCanvas.getContext('2d', { willReadFrequently: false });
        const colorInfo = document.getElementById('color-info');
        const crosshair = document.getElementById('crosshair');
        const loading = document.getElementById('loading');
        
        let screenImage = null;
        let isReady = false;
        
        window.electronAPI.onCaptureScreen((imageData, width, height) => {
          canvas.width = width;
          canvas.height = height;
          
          const imgData = new ImageData(new Uint8ClampedArray(imageData), width, height);
          ctx.putImageData(imgData, 0, 0);
          
          const offscreen = document.createElement('canvas');
          offscreen.width = width;
          offscreen.height = height;
          const offCtx = offscreen.getContext('2d');
          offCtx.putImageData(imgData, 0, 0);
          screenImage = offscreen;
          
          isReady = true;
          loading.style.display = 'none';
        });
        
        function rgbToHex(r, g, b) {
          return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
        }
        
        document.addEventListener('mousemove', (e) => {
          if (!isReady || !screenImage) return;
          
          const x = e.clientX;
          const y = e.clientY;
          
          magnifier.style.display = 'block';
          crosshair.style.display = 'block';
          
          const displayWidth = window.innerWidth;
          const displayHeight = window.innerHeight;
          
          let magX = x + 20;
          let magY = y + 20;
          
          if (magX + 140 > displayWidth) {
            magX = x - 160;
          }
          if (magY + 140 > displayHeight) {
            magY = y - 160;
          }
          if (magX < 0) magX = 10;
          if (magY < 0) magY = 10;
          
          magnifier.style.left = magX + 'px';
          magnifier.style.top = magY + 'px';
          
          crosshair.style.left = (x - 10) + 'px';
          crosshair.style.top = (y - 10) + 'px';
          
          const zoom = 8;
          const magWidth = 140;
          const magHeight = 100;
          const sourceWidth = magWidth / zoom;
          const sourceHeight = magHeight / zoom;
          
          let sourceX = x - sourceWidth / 2;
          let sourceY = y - sourceHeight / 2;
          
          if (sourceX < 0) sourceX = 0;
          if (sourceY < 0) sourceY = 0;
          if (sourceX + sourceWidth > canvas.width) sourceX = canvas.width - sourceWidth;
          if (sourceY + sourceHeight > canvas.height) sourceY = canvas.height - sourceHeight;
          
          magnifierCtx.imageSmoothingEnabled = false;
          magnifierCtx.drawImage(
            screenImage,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            magWidth,
            magHeight
          );
          
          const pixel = ctx.getImageData(x, y, 1, 1).data;
          const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
          colorInfo.innerHTML = \`HEX: <span style="color:\${hex}; text-shadow: 0 0 2px rgba(0,0,0,0.8)">\${hex}</span>\`;
          
          window.electronAPI.updatePixelColor(pixel[0], pixel[1], pixel[2], hex);
        });
        
        document.addEventListener('click', (e) => {
          if (!isReady) return;
          const pixel = ctx.getImageData(e.clientX, e.clientY, 1, 1).data;
          const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
          window.electronAPI.colorPicked(hex, pixel[0], pixel[1], pixel[2]);
        });
        
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            window.electronAPI.cancelPicker();
          }
        });
      <\/script>
    </body>
    </html>
  `;
  pickerWindow.webContents.on("did-finish-load", () => {
    captureScreen();
  });
  pickerWindow.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(pickerHtml));
  pickerWindow.once("ready-to-show", () => {
    pickerWindow == null ? void 0 : pickerWindow.show();
    pickerWindow == null ? void 0 : pickerWindow.focus();
  });
  pickerWindow.on("closed", () => {
    isPicking = false;
    pickerWindow = null;
  });
}
async function captureScreen() {
  const displays = electron.screen.getAllDisplays();
  const sources = await (await import("electron")).desktopCapturer.getSources({
    types: ["screen"],
    thumbnailSize: {
      width: displays.reduce((w, d) => w + d.bounds.width, 0),
      height: displays.reduce((h, d) => Math.max(h, d.bounds.height), 0)
    }
  });
  if (sources.length > 0 && pickerWindow) {
    const thumbnail = sources[0].thumbnail;
    const imageData = thumbnail.toBitmap();
    pickerWindow.webContents.send("capture-screen", Array.from(imageData), thumbnail.getSize().width, thumbnail.getSize().height);
  }
}
electron.ipcMain.on("update-pixel-color", (_e, r, g, b, hex) => {
  mainWindow == null ? void 0 : mainWindow.webContents.send("pixel-color-update", { r, g, b, hex });
});
electron.ipcMain.on("color-picked", (_e, hex, r, g, b) => {
  const settings = store.get("settings");
  const colors = store.get("colors");
  const newColor = {
    hex,
    timestamp: Date.now(),
    order: colors.length
  };
  colors.unshift(newColor);
  store.set("colors", colors);
  if (settings.autoCopy) {
    const colorStr = formatColor(hex, r, g, b, settings.copyFormat);
    electron.clipboard.writeText(colorStr);
    mainWindow == null ? void 0 : mainWindow.webContents.send("color-copied", colorStr);
  }
  mainWindow == null ? void 0 : mainWindow.webContents.send("color-added", newColor);
  mainWindow == null ? void 0 : mainWindow.show();
  positionWindowNearTray();
  pickerWindow == null ? void 0 : pickerWindow.close();
});
electron.ipcMain.on("cancel-picker", () => {
  pickerWindow == null ? void 0 : pickerWindow.close();
});
function formatColor(hex, r, g, b, format) {
  switch (format) {
    case "hex":
      return hex;
    case "rgb":
      return `rgb(${r}, ${g}, ${b})`;
    case "hsl": {
      const hsl = rgbToHsl(r, g, b);
      return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    }
  }
}
function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}
electron.ipcMain.handle("get-colors", () => {
  return store.get("colors");
});
electron.ipcMain.handle("get-settings", () => {
  return store.get("settings");
});
electron.ipcMain.on("save-colors", (_e, colors) => {
  store.set("colors", colors);
});
electron.ipcMain.on("delete-color", (_e, hex, timestamp) => {
  const colors = store.get("colors");
  const filtered = colors.filter((c) => !(c.hex === hex && c.timestamp === timestamp));
  store.set("colors", filtered);
});
electron.ipcMain.on("clear-colors", () => {
  store.set("colors", []);
});
electron.ipcMain.on("start-picker", () => {
  startColorPicker();
});
electron.ipcMain.on("copy-to-clipboard", (_e, text) => {
  electron.clipboard.writeText(text);
});
electron.ipcMain.on("update-settings", (_e, settings) => {
  store.set("settings", settings);
  electron.globalShortcut.unregisterAll();
  registerShortcut(settings.shortcut);
});
function registerShortcut(shortcut) {
  const ret = electron.globalShortcut.register(shortcut, () => {
    startColorPicker();
  });
  if (!ret) {
    console.log("Shortcut registration failed");
  }
}
electron.app.whenReady().then(() => {
  createMainWindow();
  createTray();
  registerShortcut(store.get("settings").shortcut);
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});
electron.app.on("will-quit", () => {
  electron.globalShortcut.unregisterAll();
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
electron.ipcMain.on("show-window", () => {
  if (mainWindow) {
    positionWindowNearTray();
    mainWindow.show();
    mainWindow.focus();
  }
});
electron.ipcMain.on("hide-window", () => {
  mainWindow == null ? void 0 : mainWindow.hide();
});
electron.ipcMain.on("quit-app", () => {
  isAppQuiting = true;
  electron.app.quit();
});
exports.MAIN_DIST = MAIN_DIST;
exports.RENDERER_DIST = RENDERER_DIST;
exports.VITE_DEV_SERVER_URL = VITE_DEV_SERVER_URL;
