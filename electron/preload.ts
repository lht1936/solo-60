import { contextBridge, ipcRenderer } from 'electron'

export interface ColorItem {
  hex: string
  timestamp: number
  order: number
}

export interface Settings {
  autoCopy: boolean
  copyFormat: 'hex' | 'rgb' | 'hsl'
  shortcut: string
}

export interface PixelColor {
  r: number
  g: number
  b: number
  hex: string
}

contextBridge.exposeInMainWorld('electronAPI', {
  getColors: (): Promise<ColorItem[]> => ipcRenderer.invoke('get-colors'),
  getSettings: (): Promise<Settings> => ipcRenderer.invoke('get-settings'),
  saveColors: (colors: ColorItem[]) => ipcRenderer.send('save-colors', colors),
  deleteColor: (hex: string, timestamp: number) => ipcRenderer.send('delete-color', hex, timestamp),
  clearColors: () => ipcRenderer.send('clear-colors'),
  startPicker: () => ipcRenderer.send('start-picker'),
  copyToClipboard: (text: string) => ipcRenderer.send('copy-to-clipboard', text),
  updateSettings: (settings: Settings) => ipcRenderer.send('update-settings', settings),
  showWindow: () => ipcRenderer.send('show-window'),
  hideWindow: () => ipcRenderer.send('hide-window'),
  quitApp: () => ipcRenderer.send('quit-app'),

  onColorAdded: (callback: (color: ColorItem) => void) => {
    ipcRenderer.on('color-added', (_e, color) => callback(color))
  },
  onColorCopied: (callback: (text: string) => void) => {
    ipcRenderer.on('color-copied', (_e, text) => callback(text))
  },
  onPixelColorUpdate: (callback: (color: PixelColor) => void) => {
    ipcRenderer.on('pixel-color-update', (_e, color) => callback(color))
  },
  onSettingsUpdated: (callback: (settings: Settings) => void) => {
    ipcRenderer.on('settings-updated', (_e, settings) => callback(settings))
  },

  onCaptureScreen: (callback: (imageData: number[], width: number, height: number) => void) => {
    ipcRenderer.on('capture-screen', (_e, imageData, width, height) => callback(imageData, width, height))
  },
  updatePixelColor: (r: number, g: number, b: number, hex: string) => {
    ipcRenderer.send('update-pixel-color', r, g, b, hex)
  },
  colorPicked: (hex: string, r: number, g: number, b: number) => {
    ipcRenderer.send('color-picked', hex, r, g, b)
  },
  cancelPicker: () => ipcRenderer.send('cancel-picker')
})

declare global {
  interface Window {
    electronAPI: {
      getColors: () => Promise<ColorItem[]>
      getSettings: () => Promise<Settings>
      saveColors: (colors: ColorItem[]) => void
      deleteColor: (hex: string, timestamp: number) => void
      clearColors: () => void
      startPicker: () => void
      copyToClipboard: (text: string) => void
      updateSettings: (settings: Settings) => void
      showWindow: () => void
      hideWindow: () => void
      quitApp: () => void

      onColorAdded: (callback: (color: ColorItem) => void) => void
      onColorCopied: (callback: (text: string) => void) => void
      onPixelColorUpdate: (callback: (color: PixelColor) => void) => void
      onSettingsUpdated: (callback: (settings: Settings) => void) => void

      onCaptureScreen: (callback: (imageData: number[], width: number, height: number) => void) => void
      updatePixelColor: (r: number, g: number, b: number, hex: string) => void
      colorPicked: (hex: string, r: number, g: number, b: number) => void
      cancelPicker: () => void
    }
  }
}
