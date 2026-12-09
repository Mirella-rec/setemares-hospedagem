"""
Gera os arquivos de marca a partir do logo original (JPG com fundo azul chapado).

  python3 scripts/brand-assets.py

Saídas:
  public/brand/logo-sun.png   marca amarela com fundo transparente (para fundos escuros/azuis)
  public/brand/logo-navy.png  mesma marca em azul-marinho (para fundos claros)
  public/brand/mark-sun.png   só o sol com coqueiros, amarelo
  public/brand/mark-navy.png  só o sol com coqueiros, azul-marinho
  src/app/icon.png            favicon 512×512 (fundo azul da marca)
  src/app/apple-icon.png      ícone iOS 180×180

O fundo é removido por "color key": cada pixel vira opacidade proporcional à
distância entre o azul do fundo e o amarelo do desenho (suaviza as bordas do JPG).
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/brand/logo-original.jpg"
OUT = ROOT / "public/brand"

BLUE = (0x38, 0xB7, 0xFE)
SUN = (0xFF, 0xDE, 0x59)
NAVY = (0x0F, 0x2D, 0x45)


def alpha_mask(img: Image.Image) -> Image.Image:
    """Opacidade 0 no azul do fundo, 255 no amarelo do desenho."""
    d = [s - b for s, b in zip(SUN, BLUE)]
    norm = sum(x * x for x in d)
    out = Image.new("L", img.size)
    px, ap = img.load(), out.load()
    for y in range(img.height):
        for x in range(img.width):
            p = px[x, y]
            t = sum((p[i] - BLUE[i]) * d[i] for i in range(3)) / norm
            # Endurece um pouco para limpar o ruído do JPG perto do fundo
            t = (t - 0.12) / 0.76
            ap[x, y] = max(0, min(255, round(t * 255)))
    return out


def colored(mask: Image.Image, rgb) -> Image.Image:
    layer = Image.new("RGBA", mask.size, rgb + (0,))
    layer.putalpha(mask)
    return layer


def save_trimmed(img: Image.Image, path: Path, pad: int = 6):
    box = img.getbbox()
    if box:
        l, t, r, b = box
        img = img.crop((max(l - pad, 0), max(t - pad, 0), min(r + pad, img.width), min(b + pad, img.height)))
    img.save(path, optimize=True)
    print(f"  {path.relative_to(ROOT)}  {img.width}×{img.height}")


def main():
    src = Image.open(SRC).convert("RGB")
    mask = alpha_mask(src)

    # Linha que separa o sol do texto: primeira faixa vazia abaixo do círculo
    rows = [sum(1 for x in range(mask.width) if mask.getpixel((x, y)) > 128) for y in range(mask.height)]
    top = next(y for y, n in enumerate(rows) if n)
    split = next(y for y in range(top + 50, mask.height) if rows[y] == 0)

    print("Gerando arquivos da marca:")
    for name, rgb in (("sun", SUN), ("navy", NAVY)):
        full = colored(mask, rgb)
        save_trimmed(full, OUT / f"logo-{name}.png")
        save_trimmed(full.crop((0, 0, full.width, split)), OUT / f"mark-{name}.png")

    icon = src.resize((512, 512), Image.LANCZOS)
    icon.save(ROOT / "src/app/icon.png", optimize=True)
    src.resize((180, 180), Image.LANCZOS).save(ROOT / "src/app/apple-icon.png", optimize=True)
    print("  src/app/icon.png  512×512\n  src/app/apple-icon.png  180×180")


if __name__ == "__main__":
    main()
