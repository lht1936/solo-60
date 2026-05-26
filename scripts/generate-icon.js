import { writeFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import zlib from 'zlib'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function createPNG(width, height, drawPixel) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  function createChunk(type, data) {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length, 0)

    const typeBuffer = Buffer.from(type, 'ascii')
    const crcData = Buffer.concat([typeBuffer, data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(crcData), 0)

    return Buffer.concat([length, typeBuffer, data, crc])
  }

  function crc32(buffer) {
    let crc = 0xffffffff
    const table = []
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let j = 0; j < 8; j++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      }
      table[i] = c
    }
    for (let i = 0; i < buffer.length; i++) {
      crc = table[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8)
    }
    return (crc ^ 0xffffffff) >>> 0
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const rawData = []
  for (let y = 0; y < height; y++) {
    rawData.push(0)
    for (let x = 0; x < width; x++) {
      const pixel = drawPixel(x, y, width, height)
      rawData.push(pixel.r, pixel.g, pixel.b, pixel.a)
    }
  }

  const idat = zlib.deflateSync(Buffer.from(rawData))

  const ihdrChunk = createChunk('IHDR', ihdr)
  const idatChunk = createChunk('IDAT', idat)
  const iendChunk = createChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk])
}

function drawIcon(x, y, width, height) {
  const cx = width / 2
  const cy = height / 2
  const r = Math.min(width, height) * 0.4

  const dx = x - cx
  const dy = y - cy
  const dist = Math.sqrt(dx * dx + dy * dy)

  let r1 = 255, g1 = 255, b1 = 255, a1 = 0

  if (dist < r) {
    const t = dist / r
    r1 = Math.round(0 + t * (88 - 0))
    g1 = Math.round(122 + t * (86 - 122))
    b1 = Math.round(255 + t * (214 - 255))
    a1 = 255
  }

  const padding = width * 0.1
  const inRoundedRect = x >= padding && x <= width - padding && 
                       y >= padding && y <= height - padding

  const rx = Math.min(x - padding, width - padding - x)
  const ry = Math.min(y - padding, height - padding - y)
  const cornerRadius = width * 0.15
  const inCorner = rx >= 0 && ry >= 0 && (rx < cornerRadius && ry < cornerRadius)
  const inCircle = inCorner ? ((rx - cornerRadius) ** 2 + (ry - cornerRadius) ** 2) <= cornerRadius ** 2 : true

  if (inRoundedRect && inCircle) {
    const nx = (x - padding) / (width - 2 * padding)
    const ny = (y - padding) / (height - 2 * padding)
    const gradientT = (nx + ny) / 2

    const r2 = Math.round(0 + gradientT * (88 - 0))
    const g2 = Math.round(122 + gradientT * (86 - 122))
    const b2 = Math.round(255 + gradientT * (214 - 255))

    const ndx = x - cx
    const ndy = y - cy
    const ndist = Math.sqrt(ndx * ndx + ndy * ndy)
    const maxDist = Math.sqrt((width/2) ** 2 + (height/2) ** 2)
    const t = ndist / maxDist

    const d1 = Math.abs(ndist - width * 0.12)
    const d2 = Math.abs(ndist - width * 0.18)
    const d3 = Math.abs(ndist - width * 0.24)

    const angle1 = Math.atan2(ndy - height * 0.08, ndx + width * 0.05)
    const angle2 = Math.atan2(ndy + height * 0.02, ndx - width * 0.06)
    const angle3 = Math.atan2(ndy + height * 0.12, ndx)

    const inCircle1 = d1 < width * 0.06 && angle1 > -Math.PI/2 && angle1 < Math.PI/2
    const inCircle2 = d2 < width * 0.05 && angle2 > -Math.PI/2 && angle2 < Math.PI/2
    const inCircle3 = d3 < width * 0.04 && angle3 > Math.PI/4 && angle3 < Math.PI * 3/4

    if (inCircle1 || inCircle2 || inCircle3) {
      return { r: 255, g: 255, b: 255, a: 255 }
    }

    return { r: r2, g: g2, b: b2, a: 255 }
  }

  return { r: 0, g: 0, b: 0, a: 0 }
}

const publicDir = path.join(__dirname, '..', 'public')
const png256 = createPNG(256, 256, drawIcon)
writeFileSync(path.join(publicDir, 'icon.png'), png256)
console.log('Icon generated successfully!')
