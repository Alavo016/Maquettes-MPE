#!/usr/bin/env python3
"""
Prépare les photos d'un prospect à partir des archives téléchargées par telecharger-images.js.

Usage :
  python3 -I outils/collecte/preparer-photos.py <slug> <archive.zip> [<archive.zip> ...]

Chaque archive doit s'appeler <slug>-<source>.zip (ex. attieke-dekoungbe-instagram.zip) :
la source (google-maps, instagram, tiktok, facebook…) devient un sous-dossier.

Effets :
  - photos ré-encodées en JPEG qualité 88, bord le plus long ≤ 2560 px, métadonnées EXIF retirées
    (orientation appliquée avant) → maquettes/<slug>/dossier/photos/<source>/
  - maquettes/<slug>/dossier/photos/photos.json : fichier, source, URL d'origine, dimensions, 5 couleurs dominantes
  - maquettes/<slug>/dossier/photos/palette.json : couleurs dominantes de l'ensemble (pour les concepts)
Images illisibles ou plus petites que 400 px de large : ignorées et listées dans le rapport.
"""
from __future__ import annotations

import io
import json
import re
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageOps

MAX_EDGE = 2560
MIN_WIDTH = 400
ROOT = Path(__file__).resolve().parents[2]


def dominant_colors(img: Image.Image, n: int = 5) -> list[dict]:
    small = img.convert("RGB")
    small.thumbnail((200, 200))
    quant = small.quantize(colors=n, method=Image.Quantize.MEDIANCUT)
    palette = quant.getpalette() or []
    counts = sorted(quant.getcolors() or [], reverse=True)
    total = sum(c for c, _ in counts) or 1
    out = []
    for count, idx in counts[:n]:
        r, g, b = palette[idx * 3: idx * 3 + 3]
        out.append({"hex": f"#{r:02x}{g:02x}{b:02x}", "part": round(count / total, 3)})
    return out


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    slug = sys.argv[1]
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        print(f"slug invalide : {slug}")
        return 2

    dest = ROOT / "maquettes" / slug / "dossier" / "photos"
    dest.mkdir(parents=True, exist_ok=True)
    manifest_path = dest / "photos.json"
    manifest = json.loads(manifest_path.read_text("utf-8")) if manifest_path.exists() else []
    known = {m["file"] for m in manifest}
    skipped: list[str] = []
    global_hist: dict[str, float] = {}

    for archive in sys.argv[2:]:
        name = Path(archive).stem
        source = name[len(slug) + 1:] if name.startswith(slug + "-") else "autre"
        with zipfile.ZipFile(archive) as zf:
            index = {}
            if "index-sources.json" in zf.namelist():
                index = {e["file"]: e["url"] for e in json.loads(zf.read("index-sources.json"))}
            for info in zf.infolist():
                if info.filename == "index-sources.json" or info.is_dir():
                    continue
                try:
                    img = Image.open(io.BytesIO(zf.read(info)))
                    img = ImageOps.exif_transpose(img).convert("RGB")
                except Exception as exc:  # image corrompue ou format non géré
                    skipped.append(f"{source}/{info.filename} (illisible : {exc})")
                    continue
                if img.width < MIN_WIDTH:
                    skipped.append(f"{source}/{info.filename} (trop petite : {img.width}px)")
                    continue
                img.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
                out_name = f"{source}/{Path(info.filename).stem}.jpg"
                (dest / source).mkdir(exist_ok=True)
                img.save(dest / out_name, "JPEG", quality=88, optimize=True, progressive=True)
                colors = dominant_colors(img)
                for c in colors:
                    global_hist[c["hex"]] = global_hist.get(c["hex"], 0) + c["part"]
                entry = {
                    "file": out_name,
                    "source": source,
                    "url": index.get(info.filename),
                    "width": img.width,
                    "height": img.height,
                    "colors": colors,
                }
                manifest = [m for m in manifest if m["file"] != out_name] + [entry]
                known.add(out_name)

    manifest.sort(key=lambda m: m["file"])
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), "utf-8")
    top = sorted(global_hist.items(), key=lambda kv: kv[1], reverse=True)[:12]
    (dest / "palette.json").write_text(json.dumps([{"hex": h, "poids": round(w, 3)} for h, w in top], indent=2), "utf-8")

    print(f"{len(manifest)} photo(s) dans {dest.relative_to(ROOT)}")
    for s in skipped:
        print(f"ignorée : {s}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
