"""Generate Android launcher icons and splash screens from resources/ brand assets."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"
ICON = Image.open(ROOT / "resources" / "icon-512.png").convert("RGBA")
SPLASH = Image.open(ROOT / "resources" / "splash-1200.png").convert("RGB")

DENSITIES = {
    "mdpi": 1.0,
    "hdpi": 1.5,
    "xhdpi": 2.0,
    "xxhdpi": 3.0,
    "xxxhdpi": 4.0,
}


def rounded(img: Image.Image, size: int) -> Image.Image:
    img = img.resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * 0.22), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def circle(img: Image.Image, size: int) -> Image.Image:
    img = img.resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def adaptive_foreground(size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = int(size * 0.78)
    art = rounded(ICON, inner)
    off = (size - inner) // 2
    canvas.paste(art, (off, off), art)
    return canvas


def cover_splash(w: int, h: int) -> Image.Image:
    src = SPLASH
    scale = max(w / src.width, h / src.height)
    nw, nh = round(src.width * scale), round(src.height * scale)
    resized = src.resize((nw, nh), Image.LANCZOS)
    left = (nw - w) // 2
    top = (nh - h) // 2
    return resized.crop((left, top, left + w, top + h))


def main() -> None:
    for name, scale in DENSITIES.items():
        folder = RES / f"mipmap-{name}"
        folder.mkdir(parents=True, exist_ok=True)
        legacy = round(48 * scale)
        rounded(ICON, legacy).save(folder / "ic_launcher.png")
        circle(ICON, legacy).save(folder / "ic_launcher_round.png")
        adaptive_foreground(round(108 * scale)).save(folder / "ic_launcher_foreground.png")

    (RES / "drawable").mkdir(parents=True, exist_ok=True)
    cover_splash(2732, 2732).save(RES / "drawable" / "splash.png")
    portraits = {"mdpi": (320, 480), "hdpi": (480, 800), "xhdpi": (720, 1280), "xxhdpi": (960, 1600), "xxxhdpi": (1280, 1920)}
    for name, (w, h) in portraits.items():
        folder = RES / f"drawable-port-{name}"
        folder.mkdir(parents=True, exist_ok=True)
        cover_splash(w, h).save(folder / "splash.png")
    lands = {"mdpi": (480, 320), "hdpi": (800, 480), "xhdpi": (1280, 720), "xxhdpi": (1600, 960), "xxxhdpi": (1920, 1280)}
    for name, (w, h) in lands.items():
        folder = RES / f"drawable-land-{name}"
        folder.mkdir(parents=True, exist_ok=True)
        cover_splash(w, h).save(folder / "splash.png")

    print("Android icons and splash screens generated.")


if __name__ == "__main__":
    main()
