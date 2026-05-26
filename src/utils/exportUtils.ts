import type { ColorItem } from '../types'
import { hexToRgb } from './colorUtils'

export function exportToSketch(colors: ColorItem[], _fileName: string = 'palette'): string {
  const sketchPalette = {
    compatibleVersion: '1.4',
    pluginVersion: '1.4',
    colors: colors.map(color => {
      const rgb = hexToRgb(color.hex)
      return {
        red: rgb.r / 255,
        green: rgb.g / 255,
        blue: rgb.b / 255,
        alpha: 1
      }
    }),
    gradients: [],
    images: []
  }

  return JSON.stringify(sketchPalette, null, 2)
}

export function exportToFigma(colors: ColorItem[], fileName: string = 'palette'): string {
  const figmaVariables = {
    variableCollectionId: `VariableCollection:${fileName}-${Date.now()}`,
    name: fileName,
    modes: [
      {
        modeId: 'Mode:1',
        name: 'Default'
      }
    ],
    variableIds: colors.map((_, i) => `Variable:color_${i}`),
    variables: colors.map((color, i) => {
      const rgb = hexToRgb(color.hex)
      return {
        id: `Variable:color_${i}`,
        name: color.hex,
        key: `color_${i}`,
        variableCollectionId: `VariableCollection:${fileName}-${Date.now()}`,
        resolvedType: 'COLOR',
        description: '',
        hiddenFromPublishing: false,
        valuesByMode: {
          'Mode:1': {
            r: rgb.r / 255,
            g: rgb.g / 255,
            b: rgb.b / 255,
            a: 1
          }
        },
        scopes: ['ALL_SCOPES'],
        codeSyntax: {}
      }
    })
  }

  return JSON.stringify(figmaVariables, null, 2)
}

export function downloadFile(content: string, fileName: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
