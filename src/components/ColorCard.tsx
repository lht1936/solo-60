import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ColorItem } from '../types'
import { hexToRgb, hexToHsl, formatColor, getContrastColor } from '../utils/colorUtils'

interface ColorCardProps {
  color: ColorItem
  onDelete: (hex: string, timestamp: number) => void
  onCopy: (text: string) => void
  copyFormat: 'hex' | 'rgb' | 'hsl'
}

export function ColorCard({ color, onDelete, onCopy, copyFormat }: ColorCardProps) {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null)
  const [showDelete, setShowDelete] = useState(false)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `${color.hex}-${color.timestamp}`
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : 'auto'
  }

  const rgb = hexToRgb(color.hex)
  const hsl = hexToHsl(color.hex)
  const contrastColor = getContrastColor(color.hex)

  const handleCopy = (format: 'hex' | 'rgb' | 'hsl') => {
    const colorStr = formatColor(color.hex, format)
    onCopy(colorStr)
    setCopiedFormat(format)
    setTimeout(() => setCopiedFormat(null), 1500)
  }

  const timeAgo = getTimeAgo(color.timestamp)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="color-card"
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <div
        className="color-preview"
        style={{ backgroundColor: color.hex, color: contrastColor }}
        {...attributes}
        {...listeners}
      >
        <span className="color-hex">{color.hex}</span>
        {showDelete && (
          <button
            className="delete-btn"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(color.hex, color.timestamp)
            }}
          >
            ×
          </button>
        )}
      </div>

      <div className="color-info">
        <div className="color-values">
          <button
            className={`format-btn ${copiedFormat === 'hex' ? 'copied' : ''}`}
            onClick={() => handleCopy('hex')}
          >
            {copiedFormat === 'hex' ? '已复制' : color.hex}
          </button>
          <button
            className={`format-btn ${copiedFormat === 'rgb' ? 'copied' : ''}`}
            onClick={() => handleCopy('rgb')}
          >
            {copiedFormat === 'rgb' ? '已复制' : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`}
          </button>
          <button
            className={`format-btn ${copiedFormat === 'hsl' ? 'copied' : ''}`}
            onClick={() => handleCopy('hsl')}
          >
            {copiedFormat === 'hsl' ? '已复制' : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`}
          </button>
        </div>
        <div className="color-time">{timeAgo}</div>
      </div>

      <button
        className="copy-main-btn"
        onClick={() => handleCopy(copyFormat)}
        style={{ backgroundColor: color.hex, color: contrastColor }}
      >
        复制 {copyFormat.toUpperCase()}
      </button>
    </div>
  )
}

function getTimeAgo(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (hours < 24) return `${hours} 小时前`
  if (days < 7) return `${days} 天前`

  return new Date(timestamp).toLocaleDateString('zh-CN')
}
