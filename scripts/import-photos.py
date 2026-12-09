"""
Importa as fotos do Drive (brand/fotos/<pasta da acomodação>/*) para o site.

  python3 scripts/import-photos.py

- Converte HEIC → JPEG com o `sips` do macOS e corrige a orientação pelo EXIF.
- Redimensiona para 1600 px no lado maior e salva WebP (qualidade 78) em
  public/img/acomodacoes/<slug>/01.webp, 02.webp… (ordem do nome do arquivo).
- Ignora fotos repetidas (mesmo conteúdo) dentro da mesma acomodação e avisa
  quando a mesma foto aparece em acomodações diferentes.
- Gera src/content/photos.ts com a lista por acomodação (a 1ª é a capa).
"""
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "brand/fotos"
OUT = ROOT / "public/img/acomodacoes"
LIST = ROOT / "src/content/photos.ts"
MAX = 1600

# Pasta do Drive → slug da acomodação no banco
FOLDERS = {
    "Casa _ suíte Guaiuba": "guaiuba",
    "Casa _suíte casal Asturias": "asturias",
    "Casa _suíte Enseada": "enseada",
    "Suite 1 _ casal": "suite-1",
    "Suite 2 _ familiar": "suite-2",
    "Suite 3_ casal": "suite-3",
    "Suite 6_ familiar": "suite-6",
    "Suite 9_familiar": "suite-9",
}
EXTS = {".heic", ".jpg", ".jpeg", ".png"}


def to_rgb_image(path: Path, tmp: Path) -> Image.Image:
    if path.suffix.lower() == ".heic":
        jpg = tmp / (path.stem + ".jpg")
        subprocess.run(["sips", "-s", "format", "jpeg", str(path), "--out", str(jpg)], check=True, capture_output=True)
        path = jpg
    img = Image.open(path)
    return ImageOps.exif_transpose(img).convert("RGB")


def main():
    if not SRC.exists():
        sys.exit(f"Pasta {SRC} não encontrada")
    shutil.rmtree(OUT, ignore_errors=True)
    seen_global: dict[str, str] = {}
    result: dict[str, list[dict]] = {}

    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for folder in sorted(SRC.iterdir()):
            if not folder.is_dir():
                continue
            slug = FOLDERS.get(folder.name.strip())
            if not slug:
                print(f"! pasta sem mapeamento, ignorada: {folder.name!r}")
                continue
            dest = OUT / slug
            dest.mkdir(parents=True, exist_ok=True)
            seen: set[str] = set()
            photos = []
            for f in sorted(p for p in folder.iterdir() if p.suffix.lower() in EXTS):
                digest = hashlib.md5(f.read_bytes()).hexdigest()
                if digest in seen:
                    print(f"  - {slug}: {f.name} repetida, ignorada")
                    continue
                if digest in seen_global and seen_global[digest] != slug:
                    print(f"  ! {f.name} também está em {seen_global[digest]} (mantida nas duas)")
                seen.add(digest)
                seen_global.setdefault(digest, slug)

                img = to_rgb_image(f, tmp)
                img.thumbnail((MAX, MAX), Image.LANCZOS)
                name = f"{len(photos) + 1:02d}.webp"
                img.save(dest / name, "WEBP", quality=78, method=6)
                photos.append({"src": f"/img/acomodacoes/{slug}/{name}", "width": img.width, "height": img.height, "original": f.name})
            result[slug] = photos
            size = sum((dest / p["src"].split("/")[-1]).stat().st_size for p in photos)
            print(f"✓ {slug}: {len(photos)} fotos, {size / 1e6:.1f} MB")

    body = json.dumps(result, ensure_ascii=False, indent=2)
    LIST.write_text(
        "// Gerado por scripts/import-photos.py — não edite à mão (rode o script de novo).\n"
        "// A primeira foto de cada acomodação é a capa; para trocar, reordene os arquivos na pasta do Drive.\n"
        "export type Photo = { src: string; width: number; height: number; original: string };\n\n"
        f"export const photosBySlug: Record<string, Photo[]> = {body};\n"
    )
    total = sum(len(v) for v in result.values())
    print(f"\n{total} fotos em {OUT.relative_to(ROOT)}; lista em {LIST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
