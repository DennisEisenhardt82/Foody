"""Macht aus den Blender-Bildern die fertigen WebP-Dateien für Foody: weicher Schatten, Rand weg, verkleinern.

1. Je Pose rendern (guckt satt wartet freut schnueffelt schlaeft), zum Beispiel:
   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P amy.py -- guckt C:/Ordner/guckt.png 1120 128 1.0
2. python bilder.py C:/Ordner ../amy
3. Ausgegebene Maße in app.js bei AMY eintragen und in sw.js die CACHE-Nummer erhöhen."""
import os, sys, numpy as np
from PIL import Image, ImageFilter
BREIT = dict(guckt=380, satt=380, wartet=540, freut=540, schnueffelt=600, schlaeft=700)

def bau(q):
    h = Image.open(q).convert("RGBA"); sp = q.replace(".png", "-schatten.png")
    if not os.path.exists(sp): return h
    a = np.asarray(Image.open(sp).convert("RGBA"))[..., 3]; H, W = a.shape
    a = np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(W / 130))).astype(float) / 255
    y, x = np.mgrid[0:H, 0:W]; dx = np.minimum(x, W - 1 - x) / W; dy = (H - 1 - y) / H
    weich = lambda v, b: np.clip(v / b, 0, 1) ** 2 * (3 - 2 * np.clip(v / b, 0, 1))
    unten = np.where((np.asarray(h)[..., 3] > 128).any(1))[0].max()   # tiefster Punkt des Hundes
    a = np.clip((a - .20) / .80, 0, 1) * .66 * weich(dx, .20) * weich(dy, .06) * weich(np.clip((unten + .035 * W - y) / W, 0, 1), .05)
    s = np.zeros((H, W, 4), "uint8"); s[..., :3] = (74, 92, 84); s[..., 3] = (a * 255).astype("uint8")
    return Image.alpha_composite(Image.fromarray(s), h)

kasten = lambda i: i.getchannel("A").point(lambda v: 255 if v > 2 else 0).getbbox()
if __name__ == "__main__":
    von, nach = sys.argv[1:3]; os.makedirs(nach, exist_ok=True)
    B = {n: bau(f"{von}/{n}.png") for n in BREIT}; g = [kasten(B[n]) for n in ("guckt", "satt")]
    rand = (min(a[0] for a in g), min(a[1] for a in g), max(a[2] for a in g), B["guckt"].height)   # beide gleich, damit beim Wechsel nichts springt
    for n, i in B.items():
        i = i.crop(rand if n in ("guckt", "satt") else kasten(i)); w = BREIT[n]; h = round(i.height * w / i.width)
        i = i.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.7, 45, 2)); z = f"{nach}/{n}.webp"
        i.save(z, quality=82, method=6, alpha_quality=88); print(f"{n}: [{w}, {h}]", round(os.path.getsize(z) / 1024), "KB")
