from pathlib import Path
from PIL import Image, ImageFile, ImageFilter

SOURCE = Path("public/images/bokamoso-mountain-hero.jpg")
OUTPUT = Path("public/images/bokamoso-mountain-hero-4k.webp")

# The source JPEG has a damaged tail/marker. Pillow's tolerant mode attempts
# to retain the decodable image data instead of discarding the whole file.
ImageFile.LOAD_TRUNCATED_IMAGES = True

if not SOURCE.is_file() or SOURCE.stat().st_size == 0:
    raise SystemExit("The original BOKAMOSO mountain artwork is missing or empty.")

with Image.open(SOURCE) as opened:
    image = opened.convert("RGB")

source_width, source_height = image.size
scale = max(3840 / source_width, 2160 / source_height)
target_size = (
    max(3840, round(source_width * scale)),
    max(2160, round(source_height * scale)),
)

upscaled = image.resize(target_size, Image.Resampling.LANCZOS)
upscaled = upscaled.filter(ImageFilter.UnsharpMask(radius=1.1, percent=135, threshold=3))
upscaled.save(OUTPUT, format="WEBP", quality=94, method=6)

with Image.open(OUTPUT) as check:
    if check.width < 3840 or check.height < 2160:
        raise SystemExit(f"Output is not 4K: {check.width}x{check.height}")
    print(f"Created {OUTPUT}: {check.width}x{check.height} WebP, quality 94.")

print("This is a high-quality 4K upscale with edge sharpening, not AI reconstruction of missing source detail.")
