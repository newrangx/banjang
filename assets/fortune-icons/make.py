#!/usr/bin/env python3
"""fortune icon pipeline: white-background cutout -> square canvas -> webp/png"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

def cutout(path, thresh=236):
    im = Image.open(path).convert('RGBA')
    a = np.array(im)
    rgb = a[:, :, :3].astype(np.int16)
    near_white = (rgb.min(axis=2) >= thresh)
    # keep only white regions connected to the border
    lbl, n = ndimage.label(near_white)
    border = set(lbl[0, :]) | set(lbl[-1, :]) | set(lbl[:, 0]) | set(lbl[:, -1])
    border.discard(0)
    bgmask = np.isin(lbl, list(border))
    alpha = np.where(bgmask, 0, 255).astype(np.uint8)
    # feather 1px so the cut edge does not look jagged
    alpha = np.array(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.7)))
    a[:, :, 3] = np.minimum(a[:, :, 3], alpha)
    return Image.fromarray(a, 'RGBA')

def square(im, size=256, pad=0.03):
    arr = np.array(im)
    ys, xs = np.where(arr[:, :, 3] > 12)
    if len(xs) == 0:
        return im.resize((size, size), Image.LANCZOS)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    im = im.crop((x0, y0, x1, y1))
    w, h = im.size
    side = int(max(w, h) * (1 + pad * 2))
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - w) // 2, (side - h) // 2), im)
    return canvas.resize((size, size), Image.LANCZOS)

def main():
    src, out = sys.argv[1], sys.argv[2]
    size = int(sys.argv[3]) if len(sys.argv) > 3 else 256
    im = square(cutout(src), size)
    if out.endswith('.webp'):
        im.save(out, 'WEBP', quality=90, method=6)
    else:
        im.save(out)
    print(os.path.basename(out), im.size, os.path.getsize(out))

if __name__ == '__main__':
    main()
