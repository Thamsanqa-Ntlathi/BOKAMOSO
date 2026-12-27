// Deterministic PNG icon generator — uses only Node built-ins, no binary blobs in git.
// Run directly or via `npm install --prefix mobile` (postinstall).
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const SIZE = 1024

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buf) {
  let c = 0xffffffff
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(typeAndData), 0)
  return Buffer.concat([len, typeAndData, crc])
}

function encodePng(pixels) {
  const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE)
  for (let y = 0; y < SIZE; y++) {
    const rowStart = y * (SIZE * 4 + 1)
    raw[rowStart] = 0 // PNG filter type 0 (None)
    pixels.copy(raw, rowStart + 1, y * SIZE * 4, (y + 1) * SIZE * 4)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(SIZE, 0)
  ihdr.writeUInt32BE(SIZE, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function createCanvas(hex) {
  const pixels = Buffer.alloc(SIZE * SIZE * 4)
  const color = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  for (let i = 0; i < SIZE * SIZE; i++) {
    pixels[i * 4] = color[0]
    pixels[i * 4 + 1] = color[1]
    pixels[i * 4 + 2] = color[2]
    pixels[i * 4 + 3] = 255
  }
  const paint = (x, y, [r, g, b], a = 1) => {
    if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return
    const i = (y * SIZE + x) * 4
    if (a >= 1) {
      pixels[i] = r; pixels[i + 1] = g; pixels[i + 2] = b; pixels[i + 3] = 255
    } else {
      pixels[i] = Math.round(pixels[i] * (1 - a) + r * a)
      pixels[i + 1] = Math.round(pixels[i + 1] * (1 - a) + g * a)
      pixels[i + 2] = Math.round(pixels[i + 2] * (1 - a) + b * a)
    }
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const rect = (x0, y0, x1, y1, col, radius = 0) => {
    const c = rgb(col)
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(SIZE, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(SIZE, Math.ceil(x1)); x++) {
        const cx = Math.max(x0 + radius, Math.min(x1 - radius - 1, x))
        const cy = Math.max(y0 + radius, Math.min(y1 - radius - 1, y))
        if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2) paint(x, y, c)
      }
    }
  }
  const circle = (cx, cy, r, col) => {
    const c = rgb(col)
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r ** 2) paint(x, y, c)
      }
    }
  }
  const poly = (points, col) => {
    const c = rgb(col)
    const ys = points.map((p) => p[1])
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(SIZE - 1, Math.ceil(Math.max(...ys))); y++) {
      const xs = []
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i]
        const [xj, yj] = points[j]
        if ((yi > y) !== (yj > y)) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi))
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(SIZE - 1, Math.floor(xs[k + 1])); x++) paint(x, y, c)
      }
    }
  }
  const line = (x0, y0, x1, y1, width, col) => {
    const minX = Math.floor(Math.min(x0, x1) - width)
    const maxX = Math.ceil(Math.max(x0, x1) + width)
    const minY = Math.floor(Math.min(y0, y1) - width)
    const maxY = Math.ceil(Math.max(y0, y1) + width)
    const dx = x1 - x0, dy = y1 - y0
    const lenSq = dx * dx + dy * dy || 1
    const c = rgb(col)
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / lenSq))
        if ((x - (x0 + t * dx)) ** 2 + (y - (y0 + t * dy)) ** 2 <= (width / 2) ** 2) paint(x, y, c)
      }
    }
  }
  const clear = () => pixels.fill(0)
  return { pixels, rect, circle, poly, line, clear }
}

function explorerIcon(transparentBg = false) {
  const cv = createCanvas('#0F4C5C')
  if (transparentBg) cv.clear()
  cv.circle(512, 512, 330, transparentBg ? '#0F4C5C' : '#136379')
  // Open book pages
  cv.poly([[232, 380], [488, 424], [488, 736], [232, 692]], '#FBF8EF')
  cv.poly([[792, 380], [536, 424], [536, 736], [792, 692]], '#F3EFE3')
  cv.rect(502, 414, 522, 746, '#D8CFB8')
  // Rising sun / aspiration star above the book
  cv.circle(512, 288, 56, '#F4A261')
  for (let a = 0; a < 8; a++) {
    const angle = (Math.PI / 4) * a
    cv.line(512 + Math.cos(angle) * 84, 288 + Math.sin(angle) * 84, 512 + Math.cos(angle) * 122, 288 + Math.sin(angle) * 122, 18, '#F4A261')
  }
  // Page lines
  for (const y of [476, 536, 596]) {
    cv.rect(280, y, 456, y + 16, '#0F4C5C')
    cv.rect(568, y, 744, y + 16, '#0F4C5C')
  }
  return encodePng(cv.pixels)
}

function plannerIcon(transparentBg = false) {
  const cv = createCanvas('#14213D')
  if (transparentBg) cv.clear()
  cv.circle(512, 512, 330, transparentBg ? '#14213D' : '#1D305C')
  // Planner card and binding clip
  cv.rect(284, 248, 740, 804, '#FBF8EF', 36)
  cv.rect(392, 206, 632, 292, '#FCA311', 26)
  // Three completed rows
  for (const y of [360, 492, 624]) {
    cv.rect(344, y, 412, y + 68, '#E6E9F2', 12)
    cv.line(356, y + 36, 374, y + 54, 13, '#0F4C5C')
    cv.line(374, y + 54, 404, y + 18, 13, '#0F4C5C')
    cv.rect(444, y + 18, 680, y + 36, '#14213D', 6)
    cv.rect(444, y + 46, 612, y + 60, '#8D99AE', 5)
  }
  return encodePng(cv.pixels)
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputs = [
  ['explorer/assets/icon.png', explorerIcon(false)],
  ['explorer/assets/adaptive-icon.png', explorerIcon(true)],
  ['planner/assets/icon.png', plannerIcon(false)],
  ['planner/assets/adaptive-icon.png', plannerIcon(true)],
]
for (const [rel, bytes] of outputs) {
  const target = path.join(root, 'mobile', rel)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, bytes)
}
