"""Generate Kazeternal animated GIFs and app icon/splash images with Pillow."""
import math
import os
from PIL import Image, ImageDraw, ImageFilter

W, H = 240, 180
LAV = (182, 163, 255)
MINT = (166, 220, 203)
PEACH = (246, 199, 185)
SKY = (168, 201, 245)
PEARL = (247, 247, 249)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GIF_DIR = os.path.join(ROOT, 'public', 'gifs')
RES_DIR = os.path.join(ROOT, 'resources')
os.makedirs(GIF_DIR, exist_ok=True)
os.makedirs(RES_DIR, exist_ok=True)


def base_bg(w=W, h=H, glows=((0.2, 0.2, LAV), (0.85, 0.85, MINT))):
    img = Image.new('RGB', (w, h), '#13141b')
    overlay = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for gx, gy, col in glows:
        r = int(max(w, h) * 0.55)
        d.ellipse([gx * w - r, gy * h - r, gx * w + r, gy * h + r], fill=col + (46,))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=max(10, w // 24)))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    return img


def heart_points(cx, cy, scale):
    pts = []
    for i in range(80):
        t = 2 * math.pi * i / 80
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * scale, cy - y * scale))
    return pts


def star_points(cx, cy, r_out, r_in, rot):
    pts = []
    for i in range(10):
        a = rot + i * math.pi / 5 - math.pi / 2
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return pts


def frame_for(kind, idx, total):
    phase = 2 * math.pi * idx / total
    bg = base_bg()
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = W // 2, H // 2

    if kind == 'wind':
        for k, (base, col, amp) in enumerate([(62, LAV, 14), (96, MINT, 16), (130, PEACH, 12)]):
            pts = []
            for x in range(-10, W + 14, 6):
                y = base + amp * math.sin(x / 42.0 + phase + k * 0.9) * (0.6 + 0.4 * math.sin(phase * 0.5 + k))
                pts.append((x, y))
            d.line(pts, fill=col, width=6, joint='curve')
            end = pts[-1]
            d.ellipse([end[0] - 12, end[1] - 12, end[0] + 12, end[1] + 12], outline=col, width=4)
        for k in range(5):
            px = (k * 53 + idx * 9) % (W + 30) - 15
            py = 28 + 26 * (k % 3) + 8 * math.sin(phase + k)
            r = 2 + (k % 2)
            d.ellipse([px - r, py - r, px + r, py + r], fill=PEARL + (120,))

    elif kind == 'heart':
        s = 3.3 * (1 + 0.12 * math.sin(phase))
        d.ellipse([cx - 66 * s * 0.75, cy - 56 * s * 0.75, cx + 66 * s * 0.75, cy + 62 * s * 0.75], fill=PEACH + (40,))
        d.polygon(heart_points(cx, cy + 8, s), fill=PEACH + (255,))
        d.polygon(heart_points(cx - 6, cy + 2, s * 0.75), fill=(255, 224, 214, 150))
        for k in range(4):
            a = phase + k * math.pi / 2
            rx, ry = cx + math.cos(a) * 84, cy + math.sin(a) * 64
            r = 3 + 2 * (0.5 + 0.5 * math.sin(phase * 2 + k))
            d.ellipse([rx - r, ry - r, rx + r, ry + r], fill=(255, 240, 233, 190))

    elif kind == 'moon':
        off = 20 + 3 * math.sin(phase)
        moon = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        md = ImageDraw.Draw(moon)
        md.ellipse([cx - 56, cy - 56, cx + 56, cy + 56], fill=(255, 244, 214, 55))
        md.ellipse([cx - 42, cy - 42, cx + 42, cy + 42], fill=(255, 246, 222, 255))
        mask = Image.new('L', (W, H), 255)
        ImageDraw.Draw(mask).ellipse([cx - 42 + off, cy - 52, cx + 42 + off + 26, cy + 34], fill=0)
        layer = Image.composite(moon, Image.new('RGBA', (W, H), (0, 0, 0, 0)), mask)
        d = ImageDraw.Draw(layer)
        for k, (sx, sy, col) in enumerate([(46, 46, SKY), (190, 54, LAV), (62, 132, MINT), (188, 126, PEACH), (154, 32, PEARL), (96, 148, SKY)]):
            tw = 0.5 + 0.5 * math.sin(phase * 2 + k * 1.7)
            r = 1.5 + 3.2 * tw
            d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=col + (int(120 + 120 * tw),))
        d.ellipse([cx - 30, cy - 30, cx - 16, cy - 16], fill=LAV + (90,))

    elif kind == 'star':
        for rr, al in [(80, 26), (62, 46)]:
            r2 = rr + 4 * math.sin(phase)
            d.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], outline=LAV + (al,), width=2)
        rot = phase * 0.5
        pts = star_points(cx, cy, 52, 22, rot)
        d.polygon(pts, fill=MINT + (255,))
        d.polygon(star_points(cx - 5, cy - 5, 30, 13, rot), fill=(230, 252, 244, 190))
        for k in range(5):
            a = -phase + k * 2 * math.pi / 5
            sx, sy = cx + math.cos(a) * 96, cy + math.sin(a) * 70
            r = 2.5 + 2 * (0.5 + 0.5 * math.sin(phase * 2 + k))
            d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=PEACH + (220,))

    elif kind == 'rain':
        for ex, ey, er, col in [(82, 56, 30, SKY), (120, 44, 36, LAV), (156, 58, 30, SKY), (120, 64, 30, SKY)]:
            d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=col + (225,))
        d.rounded_rectangle([84, 54, 158, 82], radius=14, fill=SKY + (240,))
        for k in range(9):
            x = 72 + k * 13 + (k % 3) * 2
            y = 86 + ((idx * 11 + k * 23) % 82)
            if y > H - 8:
                continue
            d.line([(x, y), (x - 4, y + 10)], fill=SKY + (190,), width=3)
        ripple = 8 + 10 * (0.5 + 0.5 * math.sin(phase))
        d.ellipse([cx - 40 - ripple, 156 - 4, cx + 40 + ripple, 156 + 5], outline=SKY + (160,), width=2)
        d.ellipse([cx - 22, 153, cx + 22, 159], fill=MINT + (120,))

    elif kind == 'bloom':
        d.line([(cx, cy + 18), (cx + 4, cy + 74)], fill=MINT + (230,), width=5)
        d.ellipse([cx + 2, cy + 44, cx + 34, cy + 62], fill=MINT + (210,))
        petals = 7
        for k in range(petals):
            a = k * 2 * math.pi / petals + phase * 0.35
            r = 40 + 5 * math.sin(phase + k)
            px, py = cx + math.cos(a) * r * 0.8, cy + math.sin(a) * r * 0.72
            col = LAV if k % 2 == 0 else PEACH
            pr = 22 + 3 * math.sin(phase + k * 0.8)
            d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=col + (210,))
        cr = 17 + 2 * math.sin(phase * 2)
        d.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(255, 235, 190, 255))
        d.ellipse([cx - cr * 0.45, cy - cr * 0.45, cx + cr * 0.45, cy + cr * 0.45], fill=PEACH + (255,))

    out = Image.alpha_composite(bg.convert('RGBA'), layer).convert('RGB')
    return out


def make_gif(kind, total=16, duration=85):
    frames = [frame_for(kind, i, total) for i in range(total)]
    path = os.path.join(GIF_DIR, f'{kind}.gif')
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=duration, loop=0, optimize=True)
    print('gif', path, os.path.getsize(path))


def make_icon(size=1024):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    overlay = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    r = int(size * 0.55)
    od.ellipse([size * 0.1 - r * 0.4, size * 0.05 - r * 0.3, size * 0.1 + r, size * 0.05 + r], fill=LAV + (90,))
    od.ellipse([size * 0.9 - r * 0.3, size * 0.95 - r * 0.4, size * 0.9 + r, size * 0.95 + r], fill=MINT + (66,))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=size // 10))
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.235), fill=255)
    bg = Image.new('RGB', (size, size), '#12131a')
    bg = Image.alpha_composite(bg.convert('RGBA'), overlay).convert('RGB').convert('RGBA')
    img.paste(bg, (0, 0), mask)
    d = ImageDraw.Draw(img)
    s = size / 1024.0

    def curve(points, color, width, start, end):
        # draw smooth quadratic-ish wind strokes
        pts = []
        for i in range(61):
            t = i / 60.0
            x = (1 - t) ** 2 * points[0][0] + 2 * (1 - t) * t * points[1][0] + t ** 2 * points[2][0]
            y = (1 - t) ** 2 * points[0][1] + 2 * (1 - t) * t * points[1][1] + t ** 2 * points[2][1]
            pts.append((x * s, y * s))
        w = int(width * s)
        d.line(pts, fill=color, width=w, joint='curve')
        for p in (pts[0], pts[-1]):
            rr = w / 2.0
            d.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], fill=color)

    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    # stroke pairs with rounded caps
    def stroke(points, color, width):
        pts = []
        for i in range(61):
            t = i / 60.0
            x = (1 - t) ** 2 * points[0][0] + 2 * (1 - t) * t * points[1][0] + t ** 2 * points[2][0]
            y = (1 - t) ** 2 * points[0][1] + 2 * (1 - t) * t * points[1][1] + t ** 2 * points[2][1]
            pts.append((x * s, y * s))
        w = int(width * s)
        ld.line(pts, fill=color, width=w, joint='curve')
        for p in (pts[0], pts[-1]):
            rr = w / 2.0
            ld.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], fill=color)
    stroke([(170, 690), (360, 520), (520, 610), ], LAV + (255,), 64)
    ld.ellipse([770, 270, 770 + 20, 270 + 20], fill=(0, 0, 0, 0))
    # simpler: two crossing wind ribbons like the logo
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    grad_a = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    grad_b = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    def ribbon(ctrl, col, w):
        pts = []
        for i in range(61):
            t = i / 60.0
            x = (1 - t) ** 2 * ctrl[0][0] + 2 * (1 - t) * t * ctrl[1][0] + t ** 2 * ctrl[2][0]
            y = (1 - t) ** 2 * ctrl[0][1] + 2 * (1 - t) * t * ctrl[1][1] + t ** 2 * ctrl[2][1]
            pts.append((x * s, y * s))
        ld.line(pts, fill=col, width=int(w * s), joint='curve')
        for p in (pts[0], pts[-1]):
            rr = w * s / 2.0
            ld.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], fill=col)
    ribbon([(170, 720), (450, 430), (760, 250)], (182, 163, 255, 255), 62)
    ribbon([(264, 250), (470, 420), (760, 760)], (166, 220, 203, 255), 62)
    ribbon([(190, 400), (360, 470), (520, 520)], (168, 201, 245, 255), 34)
    ribbon([(500, 520), (620, 540), (760, 540)], (246, 199, 185, 255), 34)
    ld.ellipse([(512 - 52) * s, (512 - 52) * s, (512 + 52) * s, (512 + 52) * s], fill=(247, 247, 249, 255))
    ld.ellipse([(512 - 24) * s, (512 - 24) * s, (512 + 24) * s, (512 + 24) * s], fill=(182, 163, 255, 255))
    img = Image.alpha_composite(img, layer)
    return img


def make_splash(size=2732):
    img = Image.new('RGB', (size, size), '#111216')
    overlay = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    r = int(size * 0.42)
    od.ellipse([size * 0.12 - r, size * 0.08 - r, size * 0.12 + r, size * 0.08 + r], fill=LAV + (60,))
    od.ellipse([size * 0.9 - r, size * 0.92 - r, size * 0.9 + r, size * 0.92 + r], fill=MINT + (40,))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=size // 9))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    icon = make_icon(560)
    img.paste(icon, ((size - 560) // 2, (size - 560) // 2 - 40), icon)
    return img


if __name__ == '__main__':
    for kind in ['wind', 'heart', 'moon', 'star', 'rain', 'bloom']:
        make_gif(kind)
    icon = make_icon(1024)
    icon.save(os.path.join(RES_DIR, 'icon.png'))
    icon.resize((512, 512), Image.LANCZOS).save(os.path.join(RES_DIR, 'icon-512.png'))
    make_splash().save(os.path.join(RES_DIR, 'splash.png'))
    make_splash(1200).resize((1200, 1200), Image.LANCZOS).save(os.path.join(RES_DIR, 'splash-1200.png'))
    print('icons done')
