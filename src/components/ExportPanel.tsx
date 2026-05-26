import { useState } from 'react'
import type { ColorItem, ExportFormat } from '../types'
import { exportToSketch, exportToFigma, downloadFile } from '../utils/exportUtils'

interface ExportPanelProps {
  colors: ColorItem[]
  onClose: () => void
}

export function ExportPanel({ colors, onClose }: ExportPanelProps) {
  const [exportName, setExportName] = useState('My Palette')
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('sketch')
  const [exporting, setExporting] = useState(false)

  const handleExport = () => {
    if (colors.length === 0) return

    setExporting(true)
    setTimeout(() => {
      let content: string
      let fileName: string
      let mimeType: string

      if (selectedFormat === 'sketch') {
        content = exportToSketch(colors, exportName)
        fileName = `${exportName}.sketchpalette`
        mimeType = 'application/json'
      } else {
        content = exportToFigma(colors, exportName)
        fileName = `${exportName}.json`
        mimeType = 'application/json'
      }

      downloadFile(content, fileName, mimeType)
      setExporting(false)
      onClose()
    }, 500)
  }

  return (
    <div className="export-panel-overlay" onClick={onClose}>
      <div className="export-panel" onClick={(e) => e.stopPropagation()}>
        <div className="export-header">
          <h3>导出调色板</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="export-body">
          <div className="form-group">
            <label>调色板名称</label>
            <input
              type="text"
              value={exportName}
              onChange={(e) => setExportName(e.target.value)}
              placeholder="输入调色板名称"
              className="export-input"
            />
          </div>

          <div className="form-group">
            <label>导出格式</label>
            <div className="format-options">
              <button
                className={`format-option ${selectedFormat === 'sketch' ? 'active' : ''}`}
                onClick={() => setSelectedFormat('sketch')}
              >
                <div className="format-icon">🎨</div>
                <div className="format-info">
                  <div className="format-name">Sketch</div>
                  <div className="format-desc">.sketchpalette 格式</div>
                </div>
              </button>

              <button
                className={`format-option ${selectedFormat === 'figma' ? 'active' : ''}`}
                onClick={() => setSelectedFormat('figma')}
              >
                <div className="format-icon">📐</div>
                <div className="format-info">
                  <div className="format-name">Figma</div>
                  <div className="format-desc">Variables JSON 格式</div>
                </div>
              </button>
            </div>
          </div>

          <div className="export-preview">
            <div className="preview-label">预览 ({colors.length} 种颜色)</div>
            <div className="preview-colors">
              {colors.slice(0, 12).map((color, i) => (
                <div
                  key={i}
                  className="preview-color"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              {colors.length > 12 && (
                <div className="preview-more">+{colors.length - 12}</div>
              )}
            </div>
          </div>
        </div>

        <div className="export-footer">
          <button className="btn-secondary" onClick={onClose}>
            取消
          </button>
          <button
            className="btn-primary"
            onClick={handleExport}
            disabled={colors.length === 0 || exporting}
          >
            {exporting ? '导出中...' : `导出 ${selectedFormat.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  )
}
