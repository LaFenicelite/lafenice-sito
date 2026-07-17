"""
La Fenice — Studio Compose Pipeline
====================================

Prende una foto raw del prodotto (sfondo qualunque) e la trasforma in una
foto "studio editoriale" perfettamente consistente con tutti gli altri prodotti
del catalogo.

Template:
  - Canvas 1200 x 1500 (4:5, formato ecommerce)
  - Sfondo bianco neutro #FAFAFA con luce soffusa dall'alto-sinistra
  - Prodotto centrato orizzontalmente, ancorato in basso (88% del canvas)
  - Ombra ellittica leggermente offsettata a sinistra (luce da sinistra)
  - Proporzioni costanti: realHeight (mm) / REFERENCE_HEIGHT_MM = % canvas
  - Micro-enhancement: sharpness + contrast + saturation lievi

Uso:
    python studio_compose.py <raw_image> <real_height_mm> <output_path>

Esempio:
    python studio_compose.py raw/01.jpg 180 ../definitiva-front.jpg
"""

import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
from rembg import remove, new_session
import io

# === Costanti del template ===
CANVAS_W = 1200
CANVAS_H = 1500
BG_COLOR = (250, 250, 250)  # #FAFAFA
# Il prodotto più alto del catalogo (mm) — riempie il PRODUCT_MAX_HEIGHT_RATIO del canvas
REFERENCE_HEIGHT_MM = 220
# Quale % di altezza canvas occupa un prodotto di REFERENCE_HEIGHT_MM
PRODUCT_MAX_HEIGHT_RATIO = 0.78
# Margine inferiore (posizione del bordo basso del prodotto)
BOTTOM_MARGIN_RATIO = 0.10

# Sessione rembg globale (caricata una sola volta)
_session = None

def get_session():
    global _session
    if _session is None:
        _session = new_session("isnet-general-use")
    return _session


def build_studio_bg() -> Image.Image:
    """Crea il canvas di sfondo con luce soffusa dall'alto-sinistra."""
    bg = Image.new("RGB", (CANVAS_W, CANVAS_H), BG_COLOR)
    # Highlight radiale dall'angolo alto-sinistra (luce di softbox)
    overlay = Image.new("L", (CANVAS_W, CANVAS_H), 0)
    draw = ImageDraw.Draw(overlay)
    # Disegniamo un grande cerchio bianco sfumato in alto a sinistra
    cx, cy = int(CANVAS_W * 0.18), int(CANVAS_H * 0.05)
    max_r = int(CANVAS_W * 1.1)
    for i, alpha in enumerate(range(50, 0, -3)):
        r = int(max_r * (i / 17))
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=alpha)
    overlay = overlay.filter(ImageFilter.GaussianBlur(180))
    # Compositiamo il highlight sul bg
    white = Image.new("RGB", (CANVAS_W, CANVAS_H), (255, 255, 255))
    bg = Image.composite(white, bg, overlay)
    return bg


def remove_background(raw_path: Path) -> Image.Image:
    """Rimuove lo sfondo dalla foto raw, ritorna RGBA + crop al bbox."""
    with open(raw_path, "rb") as fh:
        data = fh.read()
    out = remove(
        data,
        session=get_session(),
        alpha_matting=True,
        alpha_matting_foreground_threshold=240,
        alpha_matting_background_threshold=10,
        alpha_matting_erode_size=10,
    )
    img = Image.open(io.BytesIO(out)).convert("RGBA")
    bbox = img.split()[-1].getbbox()
    if bbox:
        # padding 1% per non tagliare appena fuori dal flacone
        pad = int(max(img.size) * 0.01)
        l, t, r, b = bbox
        l = max(0, l - pad); t = max(0, t - pad)
        r = min(img.size[0], r + pad); b = min(img.size[1], b + pad)
        img = img.crop((l, t, r, b))
    return img


def enhance_product(product: Image.Image) -> Image.Image:
    """Sharpness, contrast, saturation lievi — senza effetto 'photoshop'."""
    # Solo i pixel RGB; preservo l'alpha
    rgb = product.convert("RGB")
    a = product.split()[-1]
    rgb = ImageEnhance.Sharpness(rgb).enhance(1.18)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    rgb = ImageEnhance.Color(rgb).enhance(1.05)
    result = Image.merge("RGBA", (*rgb.split(), a))
    return result


def make_shadow(product_alpha: Image.Image, scale_factor: float = 1.0) -> Image.Image:
    """Genera un'ombra ellittica morbida basata sull'alpha del prodotto.
       Schiacciata in altezza, offsettata leggermente verso sinistra (luce a sx)."""
    pw, ph = product_alpha.size
    # Ombra: ellisse circa larga come la base del prodotto, alta poco (20% di ph)
    shadow_w = int(pw * 0.85)
    shadow_h = int(ph * 0.10)
    shadow = Image.new("L", (shadow_w, shadow_h), 0)
    d = ImageDraw.Draw(shadow)
    d.ellipse((0, 0, shadow_w, shadow_h), fill=130)
    shadow = shadow.filter(ImageFilter.GaussianBlur(int(shadow_h * 0.45)))
    return shadow


def compose_product(raw_path: Path, real_height_mm: float, output_path: Path):
    """Pipeline completa: raw → studio finale."""
    # 1. Background studio
    bg = build_studio_bg()

    # 2. Prodotto senza sfondo
    product = remove_background(raw_path)
    product = enhance_product(product)

    # 3. Scala in base alla realHeight (proporzioni costanti tra prodotti!)
    target_h_ratio = (real_height_mm / REFERENCE_HEIGHT_MM) * PRODUCT_MAX_HEIGHT_RATIO
    target_h_ratio = max(0.1, min(PRODUCT_MAX_HEIGHT_RATIO, target_h_ratio))
    target_h_px = int(CANVAS_H * target_h_ratio)
    pw, ph = product.size
    scale = target_h_px / ph
    target_w_px = int(pw * scale)
    product = product.resize((target_w_px, target_h_px), Image.LANCZOS)

    # 4. Ombra sotto al prodotto, leggermente a sinistra
    shadow = make_shadow(product.split()[-1])
    shadow_w, shadow_h = shadow.size
    # Posizione prodotto: centrato horizontal, bottom a (1 - BOTTOM_MARGIN_RATIO) del canvas
    prod_bottom = int(CANVAS_H * (1 - BOTTOM_MARGIN_RATIO))
    prod_x = (CANVAS_W - target_w_px) // 2
    prod_y = prod_bottom - target_h_px
    # Ombra centrata sotto il prodotto, shifted left di ~3% del prodotto
    shadow_x = prod_x + (target_w_px - shadow_w) // 2 - int(target_w_px * 0.03)
    shadow_y = prod_bottom - int(shadow_h * 0.55)
    bg_with_shadow = bg.copy()
    bg_with_shadow.paste((0, 0, 0), (shadow_x, shadow_y), shadow)

    # 5. Composit del prodotto sopra
    final = bg_with_shadow.convert("RGBA")
    final.paste(product, (prod_x, prod_y), product)
    final = final.convert("RGB")

    final.save(output_path, "JPEG", quality=92, optimize=True)
    print(f"OK -> {output_path}  ({CANVAS_W}x{CANVAS_H}, product {target_w_px}x{target_h_px} @ {target_h_ratio:.0%})")


if __name__ == "__main__":
    raw = Path(sys.argv[1])
    h_mm = float(sys.argv[2])
    out = Path(sys.argv[3])
    compose_product(raw, h_mm, out)
