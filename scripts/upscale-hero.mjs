const sharpModule = await import(process.env.SHARP_MODULE_URL || 'sharp')
const sharp = sharpModule.default || sharpModule
import { stat } from 'node:fs/promises'

const input = 'public/images/bokamoso-mountain-hero.jpg'
const output = 'public/images/bokamoso-mountain-hero-4k.webp'

const sourceStats = await stat(input)
if (sourceStats.size === 0) throw new Error('The original mountain artwork is empty.')

const metadata = await sharp(input, { failOn: 'none' }).metadata()
if (!metadata.width || !metadata.height) {
  throw new Error('Could not read the original mountain artwork dimensions.')
}

const scale = Math.max(3840 / metadata.width, 2160 / metadata.height)
const width = Math.ceil(metadata.width * scale)
const height = Math.ceil(metadata.height * scale)

await sharp(input, { failOn: 'none' })
  .rotate()
  .resize({ width, height, fit: 'fill', kernel: 'lanczos3' })
  .sharpen({ sigma: 0.8 })
  .webp({ quality: 94, effort: 6, smartSubsample: true })
  .toFile(output)

const result = await sharp(output, { failOn: 'none' }).metadata()
if ((result.width ?? 0) < 3840 || (result.height ?? 0) < 2160) {
  throw new Error(`Upscaled asset is below 4K minimum: ${result.width}×${result.height}`)
}

console.log(`Created ${output}: ${result.width}×${result.height} WebP at quality 94.`)
console.log('Note: this is a high-quality 4K upscale with sharpening; it does not invent source detail absent from the original.')
