import tinycolor from 'tinycolor2'
import type { RGB, HSL } from '../types'

export function hexToRgb(hex: string): RGB {
  const color = tinycolor(hex)
  const rgb = color.toRgb()
  return { r: rgb.r, g: rgb.g, b: rgb.b }
}

export function hexToHsl(hex: string): HSL {
  const color = tinycolor(hex)
  const hsl = color.toHsl()
  return {
    h: Math.round(hsl.h),
    s: Math.round(hsl.s * 100),
    l: Math.round(hsl.l * 100)
  }
}

export function rgbToHex(r: number, g: number, b: number): string {
  return tinycolor({ r, g, b }).toHexString().toUpperCase()
}

export function formatColor(hex: string, format: 'hex' | 'rgb' | 'hsl'): string {
  const color = tinycolor(hex)
  switch (format) {
    case 'hex':
      return color.toHexString().toUpperCase()
    case 'rgb': {
      const rgb = color.toRgb()
      return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
    }
    case 'hsl': {
      const hsl = color.toHsl()
      return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%)`
    }
  }
}

export function isLightColor(hex: string): boolean {
  return tinycolor(hex).isLight()
}

export function getContrastColor(hex: string): string {
  return isLightColor(hex) ? '#000000' : '#FFFFFF'
}
