"""Genera las capas del hero 2.5D a partir de las fotos originales.

Uso: python scripts/hero-assets.py RUTA_FOTO_EXAMEN.jpg RUTA_LOGO_CON_ICONOS.png
Escribe en public/hero/. Requiere Pillow, numpy y opencv-python-headless.
"""
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

exam_path, icons_path = sys.argv[1], sys.argv[2]
out = "public/hero/"

# ── Foto del examen: equipo en primer plano + fondo sin equipo ─────────────
exam = Image.open(exam_path).convert("RGB")
W, H = exam.size  # 1600 x 900
mask = Image.new("L", exam.size, 0)
draw = ImageDraw.Draw(mask)
# Dedo y mango del equipo (izquierda)
draw.polygon([(0, 0), (268, 0), (278, 60), (272, 150), (300, 220), (350, 288), (386, 310), (402, 360),
              (392, 410), (352, 470), (322, 520), (278, 560), (252, 620), (232, 690), (0, 712)], fill=255)
# Barra vertical blanca
draw.polygon([(418, 0), (592, 0), (598, 640), (572, 670), (450, 670), (424, 642)], fill=255)
soft = mask.filter(ImageFilter.GaussianBlur(3))

fg = exam.copy()
fg.putalpha(soft)
for width in (1600, 960):
    fg.resize((width, round(H * width / W)), Image.LANCZOS).save(f"{out}equipo-{width}.webp", quality=82, method=6)

# Fondo: se rellena lo que tapa el equipo para que al moverlo no se vea doble.
small = cv2.cvtColor(np.array(exam.resize((400, 225))), cv2.COLOR_RGB2BGR)
grown = np.array(mask.filter(ImageFilter.MaxFilter(25)).resize((400, 225)))
filled = cv2.inpaint(small, (grown > 0).astype(np.uint8), 12, cv2.INPAINT_TELEA)
filled = Image.fromarray(cv2.cvtColor(filled, cv2.COLOR_BGR2RGB)).resize(exam.size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
plate = Image.composite(filled, exam, mask.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(8)))
for width in (1600, 960):
    plate.resize((width, round(H * width / W)), Image.LANCZOS).save(f"{out}examen-{width}.webp", quality=80, method=6)

# ── Búho: mismo color que el logo completo ─────────────────────────────────
logo = Image.open("public/retilens.png").convert("RGBA")
owl = Image.open("public/buho.png").convert("RGBA")
# Posición del búho dentro del logo (template matching): escala 0.475, esquina (472, 36).
s, ox, oy = 0.475, 472, 36
size = round(owl.width * s)
owl_small = np.array(owl.resize((size, size), Image.LANCZOS)).astype(np.float32)
logo_crop = np.array(logo.crop((ox, oy, ox + size, oy + size))).astype(np.float32)
sel = (owl_small[:, :, 3] > 250) & (logo_crop[:, :, 3] > 250)
adjusted = np.array(owl).astype(np.float32)
for c in range(3):
    a, b = np.polyfit(owl_small[:, :, c][sel], logo_crop[:, :, c][sel], 1)
    adjusted[:, :, c] = np.clip(adjusted[:, :, c] * a + b, 0, 255)
def lift_dark(arr):
    """Versión para fondo oscuro: los azules muy oscuros (letras pequeñas, contornos) se aclaran."""
    arr = arr.copy()
    lum = arr[:, :, :3] @ np.array([.2126, .7152, .0722])
    lift = np.clip((95 - lum) / 95, 0, 1)[:, :, None] * .78
    arr[:, :, :3] = arr[:, :, :3] + (np.array([120, 190, 255]) - arr[:, :, :3]) * lift
    return arr


owl_fixed = Image.fromarray(lift_dark(adjusted).astype(np.uint8), "RGBA")
owl_fixed.save(f"{out}buho-1254.webp", quality=88, method=6)
owl_fixed.resize((192, 192), Image.LANCZOS).save(f"{out}buho-192.webp", quality=88, method=6)
logo_dark = Image.fromarray(lift_dark(np.array(logo).astype(np.float32)).astype(np.uint8), "RGBA")
logo_dark.save(f"{out}logo-1536.webp", quality=88, method=6)
logo_dark.resize((768, 512), Image.LANCZOS).save(f"{out}logo-768.webp", quality=88, method=6)

# ── Íconos de servicios del logo ───────────────────────────────────────────
icons = Image.open(icons_path).convert("RGB")
names = ["contacto", "esclerales", "miopia", "terapia", "rehabilitacion", "protesis"]
for name, cx in zip(names, [122, 327, 530, 727, 928, 1132]):
    r, cy = 74, 1036
    tile = icons.crop((cx - r, cy - r, cx + r, cy + r)).convert("RGBA")
    disc = Image.new("L", tile.size, 0)
    ImageDraw.Draw(disc).ellipse([2, 2, 2 * r - 2, 2 * r - 2], fill=255)
    tile.putalpha(disc.filter(ImageFilter.GaussianBlur(1)))
    tile.save(f"{out}icons/{name}.webp", quality=88, method=6)
print("ok")
