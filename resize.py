from PIL import Image
from pathlib import Path

input_dir = Path("static/img/uniques_full")
output_dir = Path("static/img/uniques_full_small")
output_dir.mkdir(exist_ok=True)

for path in input_dir.iterdir():
    if path.suffix.lower() not in [".jpg", ".jpeg", ".png"]:
        continue

    with Image.open(path) as img:
        img.thumbnail((800, 800), Image.Resampling.LANCZOS)

        output_path = output_dir / f"{path.stem}.webp"
        img.save(output_path, "WEBP", quality=85)

        print(f"Converted {path.name}")
