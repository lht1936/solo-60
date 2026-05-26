import { useState } from 'react'
import type { Settings } from '../types'

interface SettingsPanelProps {
  settings: Settings
  onSave: (settings: Settings) => void
  onClose: () => void
}

const shortcutOptions = [
  { label: 'Command + Shift + C', value: 'Command+Shift+C' },
  { label: 'Command + Shift + P', value: 'Command+Shift+P' },
  { label: 'Command + Alt + C', value: 'Command+Alt+C' },
  { label: 'Control + Shift + C', value: 'Control+Shift+C' }
]

export function SettingsPanel({ settings, onSave, onClose }: SettingsPanelProps) {
  const [localSettings, setLocalSettings] = useState<Settings>(settings)

  const handleSave = () => {
    onSave(localSettings)
    onClose()
  }

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h3>设置</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="settings-body">
          <div className="setting-item">
            <div className="setting-info">
              <div className="setting-title">自动复制</div>
              <div className="setting-desc">取色后自动复制到剪贴板</div>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={localSettings.autoCopy}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, autoCopy: e.target.checked })
                }
              />
              <span className="toggle-slider" />
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <div className="setting-title">默认复制格式</div>
              <div className="setting-desc">选择自动复制的颜色格式</div>
            </div>
            <div className="format-select">
              <button
                className={`format-btn-small ${localSettings.copyFormat === 'hex' ? 'active' : ''}`}
                onClick={() => setLocalSettings({ ...localSettings, copyFormat: 'hex' })}
              >
                HEX
              </button>
              <button
                className={`format-btn-small ${localSettings.copyFormat === 'rgb' ? 'active' : ''}`}
                onClick={() => setLocalSettings({ ...localSettings, copyFormat: 'rgb' })}
              >
                RGB
              </button>
              <button
                className={`format-btn-small ${localSettings.copyFormat === 'hsl' ? 'active' : ''}`}
                onClick={() => setLocalSettings({ ...localSettings, copyFormat: 'hsl' })}
              >
                HSL
              </button>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <div className="setting-title">取色快捷键</div>
              <div className="setting-desc">选择或修改全局快捷键</div>
            </div>
            <select
              className="shortcut-select"
              value={localSettings.shortcut}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, shortcut: e.target.value })
              }
            >
              {shortcutOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="settings-footer">
          <button className="btn-secondary" onClick={onClose}>
            取消
          </button>
          <button className="btn-primary" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
