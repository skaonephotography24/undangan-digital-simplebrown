"""Generate local placeholder images + gentle looping music for the invitation.

Run:  python3 scripts/generate-assets.py
Then: ffmpeg -y -i assets/music/background.wav assets/music/background.mp3
All output is original/generated placeholder content (no third-party photos).
"""
import math
import os
import random
import wave

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
IMG_DIR = os.path.join(ROOT, "assets", "images")
MUSIC_DIR = os.path.join(ROOT, "assets", "music")
os.makedirs(IMG_DIR, exist_ok=True)
os.makedirs(MUSIC_DIR, exist_ok=True)


def font(size, serif=True):
    candidates = [
        "/System/Library/Fonts/Supplemental/Georgia.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default(size)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(w, h, top, bottom, diagonal=False):
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        for x in range(0, w, 4):
            t = (y / max(h - 1, 1) + (x / max(w - 1, 1)) * 0.35) if diagonal else y / max(h - 1, 1)
            c = lerp(top, bottom, min(t, 1.0))
            for dx in range(4):
                if x + dx < w:
                    px[x + dx, y] = c
    return img


def bokeh(draw, w, h, rng, n=42, alpha_col=(255, 255, 255)):
    for _ in range(n):
        r = rng.randint(8, 70)
        x, y = rng.randint(-40, w), rng.randint(-40, h)
        shade = rng.randint(200, 255)
        draw.ellipse([x - r, y - r, x + r, y + r], outline=(shade, shade, shade), width=2)


def leaves(draw, w, h, rng, n=26):
    for _ in range(n):
        x, y = rng.randint(0, w), rng.choice([rng.randint(0, 90), rng.randint(h - 90, h)])
        lw, lh = rng.randint(30, 80), rng.randint(10, 22)
        col = rng.choice([(122, 106, 83), (138, 154, 123), (176, 141, 87)])
        draw.ellipse([x, y, x + lw, y + lh], fill=col)


def poster(filename, w, h, top, bottom, initials, seed, dark_text=False):
    rng = random.Random(seed)
    img = gradient(w, h, top, bottom, diagonal=True)
    d = ImageDraw.Draw(img, "RGBA")
    # soft sun / arch motif
    cx, cy = w // 2, int(h * 0.38)
    r = int(min(w, h) * 0.30)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 250, 238, 70), outline=(255, 255, 255, 140), width=3)
    d.arc([cx - r - 26, cy - r - 26, cx + r + 26, cy + r + 26], 200, 340, fill=(255, 255, 255, 160), width=3)
    bokeh(d, w, h, rng)
    leaves(d, w, h, rng)
    tc = (74, 62, 48) if dark_text else (255, 251, 240)
    f_big = font(int(min(w, h) * 0.20))
    f_small = font(int(min(w, h) * 0.045))
    tw = d.textlength(initials, font=f_big)
    d.text(((w - tw) / 2, cy - int(min(w, h) * 0.11)), initials, font=f_big, fill=tc)
    label = "A  &  L"
    tw2 = d.textlength(label, font=f_small)
    d.text(((w - tw2) / 2, cy + r + 22), label, font=f_small, fill=tc)
    img.save(os.path.join(IMG_DIR, filename), quality=88)
    print("image:", filename)


# Palettes: warm ivory/gold and sage, matching the site theme
poster("cover.jpg", 1080, 1350, (232, 214, 185), (168, 132, 96), "A&L", 11)
poster("hero.jpg", 1080, 1350, (240, 228, 202), (190, 158, 118), "A&L", 12)
poster("groom.jpg", 900, 1200, (214, 205, 180), (120, 118, 96), "A", 13)
poster("bride.jpg", 900, 1200, (238, 220, 196), (176, 140, 110), "L", 14)
poster("closing.jpg", 1080, 1350, (226, 212, 182), (150, 128, 102), "A&L", 15)
palettes = [
    ((240, 226, 200), (178, 150, 112)),
    ((216, 222, 198), (124, 140, 110)),
    ((244, 230, 214), (196, 162, 122)),
    ((228, 214, 188), (158, 132, 102)),
    ((212, 218, 200), (116, 136, 104)),
    ((238, 222, 198), (184, 152, 116)),
    ((232, 226, 204), (146, 150, 120)),
    ((242, 228, 206), (172, 140, 108)),
]
for i, (t, b) in enumerate(palettes, 1):
    w, h = (900, 1150) if i % 3 else (1150, 900)
    poster(f"gallery-0{i}.jpg", w, h, t, b, "A&L", 20 + i)


def qris_placeholder():
    rng = random.Random(42)
    s, cell = 620, 20
    img = Image.new("RGB", (s, s + 90), "white")
    d = ImageDraw.Draw(img)
    n = s // cell
    for y in range(n):
        for x in range(n):
            if rng.random() < 0.42:
                d.rectangle([x * cell, y * cell, (x + 1) * cell - 1, (y + 1) * cell - 1], fill="black")
    for bx, by in [(0, 0), (s - 140, 0), (0, s - 140)]:
        d.rectangle([bx, by, bx + 140, by + 140], fill="white", outline="black", width=6)
        d.rectangle([bx + 24, by + 24, bx + 116, by + 116], fill="black")
        d.rectangle([bx + 52, by + 52, bx + 88, by + 88], fill="white")
    f = font(34)
    txt = "QRIS — CONTOH"
    d.text(((s - d.textlength(txt, font=f)) / 2, s + 22), txt, font=f, fill=(180, 40, 40))
    img.save(os.path.join(IMG_DIR, "qris-placeholder.png"))
    print("image: qris-placeholder.png")


qris_placeholder()


def music():
    """Soft sine chord arpeggio loop (C–Am–F–G), 16 seconds, WAV 22050 Hz mono."""
    sr = 22050
    chords = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63],
              [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]]
    total = 16 * sr
    frames = bytearray()
    for i in range(total):
        t = i / sr
        chord = chords[int(t // 4) % 4]
        local = t % 4
        val = 0.0
        for j, freq in enumerate(chord):
            # arpeggiated gentle pulse per note
            pulse = 0.55 + 0.45 * math.sin(2 * math.pi * (local * 1.0 - j * 0.33))
            env = min(1.0, local / 0.4) * min(1.0, (4 - local) / 0.4)
            val += (math.sin(2 * math.pi * freq * t) + 0.3 * math.sin(4 * math.pi * freq * t)) * pulse * env
        val *= 0.16
        # 30ms crossfade at the loop point to avoid clicks
        if i > total - sr // 30:
            fade = (total - i) / (sr // 30)
            val *= fade
        if i < sr // 30:
            val *= i / (sr // 30)
        sample = int(max(-1, min(1, val)) * 32767)
        frames += sample.to_bytes(2, "little", signed=True)
    path = os.path.join(MUSIC_DIR, "background.wav")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(frames))
    print("music:", path)


music()
print("Done.")
