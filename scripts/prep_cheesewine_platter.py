"""Put the client's real platter photo on a larger slate canvas so the reel camera has room.

The food is untouched: only the plain grey background is continued outwards.
  python3 scripts/prep_cheesewine_platter.py photo.png public/cheesewine/platter.jpg
Input is the 1024x1280 photo at any scale; output is 2880x4800 (photo centred at 2048x2560).
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

W, H, PW, PH = 2880, 4800, 2048, 2560
photo = Image.open(sys.argv[1]).convert('RGB').resize((PW, PH), Image.LANCZOS)
a = np.asarray(photo).astype(np.float32)
x0, y0 = (W - PW) // 2, (H - PH) // 2

# Smooth background from the grey pixels only, continued outwards from the photo's own edges.
s = a[::8, ::8]
grey = ((s.max(2) - s.min(2) < 22) & (s.mean(2) > 55) & (s.mean(2) < 125)).astype(np.float32)


def soft(ch, sigma):
    n = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-n, n + 1) / sigma) ** 2)
    k /= k.sum()
    ch = np.pad(ch, n, 'edge')
    ch = np.apply_along_axis(np.convolve, 0, ch, k, 'valid')
    return np.apply_along_axis(np.convolve, 1, ch, k, 'valid')


weight = soft(grey, 9) + 1e-4
small = np.stack([soft(s[..., c] * grey + 1e-4 * s[grey > 0][:, c].mean(), 9) / weight for c in range(3)], -1)
px, py = (W - PW) // 16, (H - PH) // 16
small = np.pad(small, ((py, py), (px, px), (0, 0)), 'edge')
small = np.stack([soft(small[..., c], 5) for c in range(3)], -1)
bg = np.stack([np.asarray(Image.fromarray(small[..., c].astype(np.float32)).resize((W, H), Image.BICUBIC)) for c in range(3)], -1).copy()
rng = np.random.default_rng(4)
for cell, amp in ((60, 2.2), (14, 1.6), (3, 1.4)):  # slate mottling
    n = Image.fromarray((rng.random((H // cell + 1, W // cell + 1)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    bg += ((np.asarray(n).astype(np.float32) / 255 - 0.5) * 2 * amp)[..., None]

mask = Image.new('L', (W, H), 0)
mask.paste(255, (x0 + 24, y0 + 10, x0 + PW - 24, y0 + PH - 10))
mask = mask.filter(ImageFilter.GaussianBlur(9))
out = Image.fromarray(bg.clip(0, 255).astype(np.uint8))
full = out.copy()  # so the feathered edge never mixes in black
full.paste(photo, (x0, y0))
out.paste(full, (0, 0), mask)
out.save(sys.argv[2], quality=90)
