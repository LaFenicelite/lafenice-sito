"""
La Fenice — Normalize Frontal
==============================

Prende una foto prodotto già "quasi finita" (sfondo bianco/neutro, prodotto centrato)
e la riporta a un canvas standard 1200x1500 con:
  - sfondo campionato dai bordi della foto originale (nessuna alterazione tonale)
  - prodotto scalato in base a realHeight (mm) per occupare visivamente lo stesso spazio
  - posizionamento coerente (bottom-anchored, centrato orizzontalmente)

Non usa rembg -> nessun alone, quality originale preservata.
Assume che lo sfondo della sorgente sia neutro (delta < 5 tra i canali RGB).

Uso:
    python normalize_frontal.py <input.png> <real_height_mm> <output.jpg>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

# === Costanti del template ===
CANVAS_W = 1200
CANVAS_H = 1500
REFERENCE_HEIGHT_MM = 220
# Un prodotto a REFERENCE_HEIGHT_MM occupa questo % del canvas in altezza
MAX_PRODUCT_HEIGHT_RATIO = 0.78
# Posizione verticale del CENTRO del prodotto (0.5 = centro esatto,
# 0.55 = leggermente sotto il centro = bilanciamento ottico più naturale).
# Con 0.5, quando il modal usa object-cover il prodotto appare centrato.
VERTICAL_ANCHOR = 0.52
# Feather in px per i bordi del crop (nasconde eventuale mismatch tonale)
FEATHER_PX = 12


def sample_bg(im):
    """Media dei 4 angoli (80x80 px) come colore di sfondo."""
    arr = np.array(im.convert("RGB"))
    corners = [arr[:80, :80], arr[:80, -80:], arr[-80:, :80], arr[-80:, -80:]]
    stack = np.concatenate([c.reshape(-1, 3) for c in corners])
    return tuple(int(x) for x in stack.mean(axis=0))


def find_product_bounds(im, threshold=232):
    """Bbox della zona non-sfondo. threshold: soglia per considerare 'bianco'."""
    arr = np.array(im.convert("RGB"))
    # Un pixel è 'prodotto' se il min RGB è sotto la soglia (non è quasi-bianco)
    mask = arr.min(axis=2) < threshold
    rows = np.where(mask.any(axis=1))[0]
    cols = np.where(mask.any(axis=0))[0]
    if len(rows) == 0:
        return None
    return int(cols[0]), int(rows[0]), int(cols[-1]), int(rows[-1])


def normalize(input_path: Path, real_h_mm: float, output_path: Path):
    src = Image.open(input_path).convert("RGB")
    print(f"[input]  {input_path.name}  {src.size}")

    bg_color = sample_bg(src)
    print(f"         bg={bg_color}")

    bounds = find_product_bounds(src)
    if bounds is None:
        raise SystemExit("Nessun prodotto trovato")
    L, T, R, B = bounds
    product_w = R - L
    product_h = B - T
    print(f"         product bbox: ({L},{T})-({R},{B})  {product_w}x{product_h}")

    # Crop stretto sul prodotto + padding minimo (evita di tagliare bordi soft)
    pad = 8
    cL = max(0, L - pad)
    cT = max(0, T - pad)
    cR = min(src.size[0], R + pad)
    cB = min(src.size[1], B + pad)
    crop = src.crop((cL, cT, cR, cB))
    crop_product_h = product_h  # invariato (il padding è simmetrico)
    print(f"         crop: {crop.size}")

    # Target: quale altezza deve avere il prodotto sul canvas 1500?
    target_ratio = MAX_PRODUCT_HEIGHT_RATIO * (real_h_mm / REFERENCE_HEIGHT_MM)
    target_ratio = max(0.15, min(MAX_PRODUCT_HEIGHT_RATIO, target_ratio))
    target_product_px = int(CANVAS_H * target_ratio)
    scale = target_product_px / crop_product_h
    new_crop_w = int(crop.size[0] * scale)
    new_crop_h = int(crop.size[1] * scale)
    crop = crop.resize((new_crop_w, new_crop_h), Image.LANCZOS)
    print(f"         scaled crop: {crop.size}  product will be ~{target_product_px}px ({target_ratio:.1%} canvas)")

    # Canvas di destinazione, riempito col colore di sfondo campionato
    canvas = Image.new("RGB", (CANVAS_W, CANVAS_H), bg_color)

    # Convertiamo il crop in RGBA con una maschera di feather sui bordi
    # (in modo che eventuale differenza di 1-2 punti di bg si dissolva)
    mask = Image.new("L", crop.size, 255)
    fdraw = ImageDraw.Draw(mask)
    # Rettangolo interno pieno, esterno sfumato
    fdraw.rectangle([FEATHER_PX, FEATHER_PX, crop.size[0] - FEATHER_PX, crop.size[1] - FEATHER_PX], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(FEATHER_PX / 2))

    # Posizione: centrato orizzontalmente + CENTRO VERTICALE del prodotto
    # ancorato a VERTICAL_ANCHOR del canvas (default 0.52).
    # Coordinate del prodotto NELLA crop scalata:
    p_top_scaled = int((T - cT) * scale)
    p_bot_scaled = int((B - cT) * scale)
    p_center_scaled = (p_top_scaled + p_bot_scaled) / 2
    target_center_px = CANVAS_H * VERTICAL_ANCHOR
    paste_x = (CANVAS_W - new_crop_w) // 2
    paste_y = int(target_center_px - p_center_scaled)

    canvas.paste(crop, (paste_x, paste_y), mask)

    canvas.save(output_path, "JPEG", quality=93, optimize=True)
    print(f"[ok]     -> {output_path.name}  ({CANVAS_W}x{CANVAS_H})\n")


if __name__ == "__main__":
    normalize(Path(sys.argv[1]), float(sys.argv[2]), Path(sys.argv[3]))
