import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  pointerWithin
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy
} from '@dnd-kit/sortable'
import { useState } from 'react'
import type { ColorItem } from '../types'
import { ColorCard } from './ColorCard'

interface ColorGridProps {
  colors: ColorItem[]
  onReorder: (colors: ColorItem[]) => void
  onDelete: (hex: string, timestamp: number) => void
  onCopy: (text: string) => void
  copyFormat: 'hex' | 'rgb' | 'hsl'
}

export function ColorGrid({ colors, onReorder, onDelete, onCopy, copyFormat }: ColorGridProps) {
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (over && active.id !== over.id) {
      const oldIndex = colors.findIndex(
        (c) => `${c.hex}-${c.timestamp}` === active.id
      )
      const newIndex = colors.findIndex(
        (c) => `${c.hex}-${c.timestamp}` === over.id
      )

      const newColors = arrayMove(colors, oldIndex, newIndex).map((c, i) => ({
        ...c,
        order: i
      }))
      onReorder(newColors)
    }
  }

  const activeColor = activeId
    ? colors.find((c) => `${c.hex}-${c.timestamp}` === activeId)
    : null

  if (colors.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🎨</div>
        <p className="empty-title">暂无颜色</p>
        <p className="empty-desc">使用快捷键 Command+Shift+C 开始取色</p>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={colors.map((c) => `${c.hex}-${c.timestamp}`)}
        strategy={rectSortingStrategy}
      >
        <div className="color-grid">
          {colors.map((color) => (
            <ColorCard
              key={`${color.hex}-${color.timestamp}`}
              color={color}
              onDelete={onDelete}
              onCopy={onCopy}
              copyFormat={copyFormat}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeColor ? (
          <div
            className="drag-overlay"
            style={{ backgroundColor: activeColor.hex }}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
