"""
Gera a imagem de compartilhamento (WhatsApp, Facebook, X etc.):
  python3 scripts/og-image.py
Saídas: src/app/opengraph-image.jpg e src/app/twitter-image.jpg (1200×630).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
W, H, BAR = 1200, 630, 86
SKY, NAVY, SUN = (0x38, 0xB7, 0xFE), (0x0C, 0x35, 0x53), (0xFF, 0xDE, 0x59)
PHOTO = ROOT / "public/img/acomodacoes/asturias/02.webp"
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
TAGLINE = "Temporada no Guarujá  ·  5 min da Praia da Enseada"


def main():
    og = Image.new("RGB", (W, H), SKY)

    # Foto à direita, recortada para preencher
    photo = ImageOps.fit(Image.open(PHOTO).convert("RGB"), (W - 520, H - BAR), Image.LANCZOS)
    og.paste(photo, (520, 0))

    # Logo original (fundo azul igual ao painel) centralizado à esquerda
    logo = Image.open(ROOT / "public/brand/logo-original.jpg").convert("RGB").resize((470, 470), Image.LANCZOS)
    og.paste(logo, (25, (H - BAR - 470) // 2))

    # Faixa inferior com a frase
    d = ImageDraw.Draw(og)
    d.rectangle((0, H - BAR, W, H), fill=NAVY)
    font = ImageFont.truetype(FONT, 34)
    tw = d.textlength(TAGLINE, font=font)
    d.text(((W - tw) / 2, H - BAR + (BAR - 40) / 2), TAGLINE, font=font, fill=SUN)

    for name in ("opengraph-image.jpg", "twitter-image.jpg"):
        og.save(ROOT / "src/app" / name, quality=86, optimize=True, progressive=True)
    alt = "Suítes Sete Mares — temporada no Guarujá, a 5 minutos da Praia da Enseada"
    for name in ("opengraph-image.alt.txt", "twitter-image.alt.txt"):
        (ROOT / "src/app" / name).write_text(alt)
    print("ok: src/app/opengraph-image.jpg e twitter-image.jpg")


if __name__ == "__main__":
    main()
