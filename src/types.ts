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

export interface RGB {
  r: number
  g: number
  b: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

export type ExportFormat = 'sketch' | 'figma'
