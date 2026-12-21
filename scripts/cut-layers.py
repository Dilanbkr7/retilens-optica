"""
Recorta las 7 capas del despiece desde la imagen de referencia de Diego
(fondo azul oscuro) y las guarda como WebP con transparencia en public/hero/.

  python3 scripts/cut-layers.py <imagen-de-referencia.png>

Cómo separa el fondo: ajusta un degradado suave al fondo y calcula cuánto se
aparta cada píxel de él. Así el vidrio (lágrima, córnea, cristalino, vítreo)
queda translúcido y las piezas opacas (iris, retina, esclera) se rellenan con
su silueta. Las líneas guía cian (punto + línea a la etiqueta) se borran y se
repintan; el resto del cian es brillo del vidrio y se conserva.
Si cambian los tamaños que imprime, actualiza w y h en LAYERS (app/EyeLayers.tsx).
Las cajas están en píxeles de la referencia de 941 x 1671.
"""
import sys
import cv2
import numpy as np

SRC = sys.argv[1]
OUT = "public/hero/"
# id: (x0, y0, x1, y1, opaca)
BOXES = {
    "lagrima": (262, 128, 662, 282, False),
    "cornea": (250, 252, 668, 424, False),
    "iris": (296, 398, 626, 712, True),
    "cristalino": (262, 700, 656, 846, False),
    "vitreo": (296, 844, 616, 1094, False),
    "retina": (256, 1060, 656, 1280, True),
    "esclera": (262, 1244, 660, 1480, True),
}

img = cv2.imread(SRC, cv2.IMREAD_COLOR).astype(np.float32)  # BGR
h, w = img.shape[:2]

# Líneas guía y texto cian: color saturado cian (con su borde suavizado).
b, g, r = img[..., 0], img[..., 1], img[..., 2]
cyan = (np.minimum(b, g) > 90) & (np.minimum(b, g) - r > 70) & (np.abs(b - g) < 45)
cyan = cv2.dilate(cyan.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
# Solo se borra el cian que cae en los pasillos de las líneas guía (punto +
# línea que sale hacia la etiqueta); el resto es brillo o iridiscencia del vidrio.
GUIDES = [(248, 196, 57, 35), (633, 331, 72, 39), (232, 531, 83, 38), (634, 736, 47, 33),
          (242, 921, 74, 39), (633, 1104, 51, 39), (238, 1311, 59, 32)]
lane = np.zeros(cyan.shape, bool)
for (gx, gy, gw, gh) in GUIDES:
    lane[max(0, gy - 8):gy + gh + 8, max(0, gx - 8):gx + gw + 8] = True
guide = cyan & lane

# Fondo estimado: un degradado suave (polinomio de grado 3 en x, y) ajustado a
# los píxeles que no son piezas, texto ni líneas.
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
free = ~cyan & (img.mean(axis=2) < 70)
for (x0, y0, x1, y1, _) in BOXES.values():
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + 12, (y1 - y0) / 2 + 12
    free &= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 > 1
free[:110] = False  # encabezado
free[1480:] = False  # globo del búho
X, Y = xx / w, yy / h
terms = [np.ones_like(X), X, Y, X * X, X * Y, Y * Y, X ** 3, X * X * Y, X * Y * Y, Y ** 3]
A = np.stack([t[free] for t in terms], 1)
bg = np.zeros_like(img)
for ch in range(3):
    v = img[..., ch][free]
    keep = np.ones(len(v), bool)
    for _ in range(3):  # descarta los píxeles que se alejan del ajuste
        coef, *_ = np.linalg.lstsq(A[keep], v[keep], rcond=None)
        res = A @ coef - v
        keep = np.abs(res) < 2.5 * res[keep].std() + 1
    bg[..., ch] = sum(c * t for c, t in zip(coef, terms))

# Alfa por canal: más claro que el fondo (hacia blanco) o más oscuro (hacia negro).
up = (img - bg) / np.maximum(255 - bg, 1)
down = (bg - img) / 80  # más oscuro que el fondo (sombras, pupila)
alpha = np.max(np.where(img > bg, up, down), axis=2)
alpha = np.clip((alpha - .035) / .965, 0, 1)  # piso de ruido de compresión
# Solo lo más claro que el fondo: la silueta de las piezas opacas no debe tomar
# su sombra proyectada (más oscura que el fondo).
light = np.clip(np.max(up, axis=2), 0, 1)



def largest(mask):
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    if n <= 1:
        return mask
    keep = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    return lab == keep


def fill_holes(mask):
    m = mask.astype(np.uint8) * 255
    flood = m.copy()
    cv2.floodFill(flood, np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8), (0, 0), 255)
    return (m | cv2.bitwise_not(flood)) > 0


# Piezas que en la referencia se tocan con sus vecinas: cómo quitar la vecina.
ELLIPSE = {"iris", "cristalino", "vitreo"}  # se recortan a su elipse
# Franjas (lado, alto en px, qué color pertenece a la pieza). En BGR: 0 azul, 1 verde, 2 rojo.
BANDS = {
    "cristalino": [("top", 12, lambda px: np.zeros(px.shape[:2], bool))],  # quita el borde de la córnea
    "vitreo": [("bottom", 26, lambda px: (px[..., 2] - px[..., 0]) < 40)],  # quita el borde naranja de la retina
    "retina": [("top", 46, lambda px: (px[..., 2] - px[..., 0]) > 60),  # quita el vítreo (vidrio sobre el borde)
               ("bottom", 30, lambda px: (px[..., 2] - px[..., 1]) > 45)],  # quita el borde de la esclera
    "esclera": [("top", 44, lambda px: ((px[..., 2] - px[..., 0]) < 70) & (px.mean(axis=2) > 100))],  # quita el fondo de la retina
}
# Restos de la vecina que tapan la boca de los cuencos: se vuelven transparentes.
MOUTH = {
    "esclera": (56, lambda px: ((px[..., 2] - px[..., 0]) > 50) & (px[..., 1] < px[..., 2] * .6)),  # fondo naranja de la retina
    "retina": (50, lambda px: (px[..., 2] - px[..., 0]) < 55),  # vidrio del vítreo sobre la boca
}

for name, (x0, y0, x1, y1, opaque) in BOXES.items():
    a = alpha[y0:y1, x0:x1].copy()
    px = img[y0:y1, x0:x1].copy()
    hit = guide[y0:y1, x0:x1]
    on = (light[y0:y1, x0:x1] > .12) if opaque else (a > .12)
    for side, size, mine in BANDS.get(name, []):
        band = np.zeros_like(hit)
        if side == "top":
            band[:size] = True
        else:
            band[-size:] = True
        a[band & ~mine(px)] = 0
        on[band & ~mine(px)] = False
    # Silueta: zona con señal, cerrada y sin agujeros; se queda la pieza más grande.
    sig = cv2.morphologyEx((on & ~hit).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
    shape = fill_holes(largest(sig))
    found = shape.copy()
    hit = cv2.dilate(hit.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    if name in ELLIPSE:
        cnts, _ = cv2.findContours(shape.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        el = cv2.fitEllipse(max(cnts, key=cv2.contourArea))
        m = np.zeros(shape.shape, np.uint8)
        cv2.ellipse(m, el, 1, -1)
        shape = m > 0
    elif opaque:
        # Cuencos: su contorno convexo tapa las mordidas que dejan la vecina y el punto guía.
        cnts, _ = cv2.findContours(shape.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        m = np.zeros(shape.shape, np.uint8)
        cv2.fillPoly(m, [cv2.convexHull(max(cnts, key=cv2.contourArea))], 1)
        shape = m > 0
    soft = cv2.GaussianBlur(cv2.dilate(shape.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)
    a = a * soft
    # Líneas guía cian: fuera de la pieza se borran; sobre ella (y en las mordidas
    # de las piezas opacas) se rellenan con el color vecino.
    inside = cv2.dilate(shape.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    a[hit & ~inside] = 0
    fix = hit & inside
    if opaque:
        fix |= shape & ~cv2.dilate(found.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    mouth = None
    if name in MOUTH:
        size, theirs = MOUTH[name]
        rp = np.zeros(fix.shape, bool)
        rp[:size] = True
        bad = cv2.morphologyEx((rp & theirs(px)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        bad = cv2.morphologyEx(bad, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        # Solo lo que toca el borde de arriba (lo que tapa la boca), no las venas.
        n, lab = cv2.connectedComponents(bad)
        top = set(np.unique(lab[:3])) - {0}
        mouth = np.isin(lab, list(top))
        mouth = cv2.GaussianBlur(cv2.dilate(mouth.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.5)
    if fix.any():
        f = fix.astype(np.uint8)
        px = cv2.inpaint(np.clip(px, 0, 255).astype(np.uint8), f, 7, cv2.INPAINT_TELEA).astype(np.float32)
        if not opaque:
            a = cv2.inpaint((a * 255).astype(np.uint8), f, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
    if opaque:
        core = cv2.erode(shape.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
        core = cv2.GaussianBlur(core, (0, 0), 1.2)
        a = np.maximum(a, core)
    if mouth is not None:
        a = a * (1 - mouth)
    # Color sin el fondo: se despeja el color original del objeto.
    bgc = bg[y0:y1, x0:x1]
    aa = np.maximum(a, 1e-3)[..., None]
    col = np.clip(bgc + (px - bgc) / aa, 0, 255)
    col = np.where(a[..., None] > .98, px, col)
    rgba = np.dstack([col, a * 255]).astype(np.uint8)  # BGRA
    # Recorte al contenido visible.
    ys, xs = np.where(a > .02)
    rgba = rgba[max(ys.min() - 4, 0):ys.max() + 5, max(xs.min() - 4, 0):xs.max() + 5]
    ok, buf = cv2.imencode(".webp", rgba, [cv2.IMWRITE_WEBP_QUALITY, 90])
    open(f"{OUT}capa-{name}.webp", "wb").write(buf.tobytes())
    print(name, rgba.shape[1], "x", rgba.shape[0], "ratio", round(rgba.shape[0] / rgba.shape[1], 3), len(buf) // 1024, "KB")
