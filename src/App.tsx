import { useState, useEffect, useCallback } from 'react'
import type { ColorItem, Settings } from './types'
import { ColorGrid } from './components/ColorGrid'
import { ExportPanel } from './components/ExportPanel'
import { SettingsPanel } from './components/SettingsPanel'
import './App.css'

function App() {
  const [colors, setColors] = useState<ColorItem[]>([])
  const [settings, setSettings] = useState<Settings>({
    autoCopy: true,
    copyFormat: 'hex',
    shortcut: 'Command+Shift+C'
  })
  const [showExport, setShowExport] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [copiedText, setCopiedText] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    const savedColors = await window.electronAPI.getColors()
    const savedSettings = await window.electronAPI.getSettings()
    setColors(savedColors)
    setSettings(savedSettings)
  }, [])

  useEffect(() => {
    loadData()

    window.electronAPI.onColorAdded((color) => {
      setColors((prev) => [color, ...prev])
    })

    window.electronAPI.onColorCopied((text) => {
      showCopiedNotification(text)
    })

    window.electronAPI.onSettingsUpdated((newSettings) => {
      setSettings(newSettings)
    })
  }, [loadData])

  const showCopiedNotification = (text: string) => {
    setCopiedText(text)
    setTimeout(() => setCopiedText(null), 2000)
  }

  const handleStartPicker = () => {
    window.electronAPI.startPicker()
  }

  const handleCopy = useCallback((text: string) => {
    window.electronAPI.copyToClipboard(text)
    showCopiedNotification(text)
  }, [])

  const handleDelete = useCallback((hex: string, timestamp: number) => {
    setColors((prev) => prev.filter((c) => !(c.hex === hex && c.timestamp === timestamp)))
    window.electronAPI.deleteColor(hex, timestamp)
  }, [])

  const handleReorder = useCallback((newColors: ColorItem[]) => {
    setColors(newColors)
    window.electronAPI.saveColors(newColors)
  }, [])

  const handleClearAll = () => {
    if (confirm('确定要清空所有颜色吗？')) {
      setColors([])
      window.electronAPI.clearColors()
    }
  }

  const handleSaveSettings = (newSettings: Settings) => {
    setSettings(newSettings)
    window.electronAPI.updateSettings(newSettings)
  }

  const handleQuit = () => {
    window.electronAPI.quitApp()
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <div className="header-left">
          <div className="app-logo">🎨</div>
          <div className="app-title">
            <h1>ColorPicker Pro</h1>
            <span className="app-subtitle">专业屏幕取色工具</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setShowSettings(true)} title="设置">
            ⚙️
          </button>
          <button className="icon-btn" onClick={handleQuit} title="退出">
            ⏻
          </button>
        </div>
      </div>

      <div className="action-bar">
        <button className="primary-btn" onClick={handleStartPicker}>
          <span className="btn-icon">🎯</span>
          开始取色
          <span className="shortcut">{settings.shortcut}</span>
        </button>

        <div className="secondary-actions">
          <button
            className="secondary-btn"
            onClick={() => setShowExport(true)}
            disabled={colors.length === 0}
          >
            📤 导出
          </button>
          <button
            className="secondary-btn danger"
            onClick={handleClearAll}
            disabled={colors.length === 0}
          >
            🗑️ 清空
          </button>
        </div>
      </div>

      <div className="status-bar">
        <span className="auto-copy-badge">
          {settings.autoCopy ? (
            <>📋 自动复制已开启 ({settings.copyFormat.toUpperCase()})</>
          ) : (
            <>📋 自动复制已关闭</>
          )}
        </span>
        <span className="color-count">共 {colors.length} 种颜色</span>
      </div>

      <div className="content-area">
        <ColorGrid
          colors={colors}
          onReorder={handleReorder}
          onDelete={handleDelete}
          onCopy={handleCopy}
          copyFormat={settings.copyFormat}
        />
      </div>

      {copiedText && (
        <div className="copy-toast">
          <span className="toast-icon">✓</span>
          已复制: {copiedText}
        </div>
      )}

      {showExport && (
        <ExportPanel colors={colors} onClose={() => setShowExport(false)} />
      )}

      {showSettings && (
        <SettingsPanel
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}

export default App
