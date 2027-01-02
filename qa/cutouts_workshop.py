"""Background removal for the client's workshop photos (the three gt-skid-* cutouts).

Offline, no API: uses the ISNet general-use model through onnxruntime.
Model (one-off download, about 170 MB, keep it outside the repo):
  https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx

Run:  python qa/cutouts_workshop.py <model.onnx> <photos_dir> <out_dir>
Needs: numpy, pillow, opencv-python, scipy, onnxruntime.

Steps per photo: 1) neural mask on a square, border-padded 1024 canvas;
2) smoothstep threshold, keep only the large connected parts, erode and blur the edge;
3) replace edge colours with the nearest solid-interior colour so no backdrop colour
survives as a fringe; 4) crop to the object and save as webp.

Photo number = position in the original set of 19 NEWpIC photos when sorted by the last 30
characters of the file name. Since 2027-01-02 NEWpIC holds only the 6 photos used on the site;
the other 13 are in _archive/cleanup-2027-01-02/pictures/NEWpIC-not-on-site. To reproduce the
numbers, point <photos_dir> at a folder holding all 19 (copy both). Only the photos that separate cleanly from their backdrop are cut out; the
others (black frames, ghosted shots) are used as full photos instead.
"""
import glob
import os
import sys

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from scipy import ndimage

MODEL, SRC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
# photo number -> output name
PICKS = {5: "train-gt-skid-long", 11: "train-gt-skid-labelled", 16: "train-gt-skid-cabinet"}

sess = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
files = sorted(glob.glob(os.path.join(SRC, "*.jpeg")), key=lambda f: f[-30:])
os.makedirs(OUT, exist_ok=True)


def mask(im):
    w, h = im.size
    side = max(w, h)
    ox, oy = (side - w) // 2, (side - h) // 2
    sq = Image.new("RGB", (side, side))
    sq.paste(im, (ox, oy))
    arr = np.array(sq)
    # copy the border colour into the padding so it is not mistaken for an object
    if oy:
        arr[:oy] = arr[oy][None]
        arr[oy + h:] = arr[oy + h - 1][None]
    if ox:
        arr[:, :ox] = arr[:, ox][:, None]
        arr[:, ox + w:] = arr[:, ox + w - 1][:, None]
    x = np.array(Image.fromarray(arr).resize((1024, 1024), Image.LANCZOS)).astype(np.float32)
    x = (x / max(x.max(), 1e-6) - np.array([0.485, 0.456, 0.406], np.float32))
    y = sess.run(None, {"input_image": x.transpose(2, 0, 1)[None]})[0][0, 0]
    y = (y - y.min()) / (y.max() - y.min() + 1e-9)
    m = Image.fromarray((y * 255).astype(np.uint8)).resize((side, side), Image.LANCZOS)
    return np.array(m.crop((ox, oy, ox + w, oy + h))).astype(np.float32) / 255


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def cut(im, m, lo=0.30, hi=0.80, share=0.004):
    a = smooth(m, lo, hi)
    labels, n = ndimage.label(a > 0.5)
    if n:
        sizes = ndimage.sum(a > 0.5, labels, range(1, n + 1))
        keep = np.isin(labels, [k + 1 for k, v in enumerate(sizes) if v >= share * sizes.max()])
        a = a * ndimage.binary_dilation(keep, iterations=3)
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), np.uint8)), (0, 0), 0.9)
    rgb = np.array(im)
    inside = cv2.erode((a > 0.97).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    idx = ndimage.distance_transform_edt(~inside, return_distances=False, return_indices=True)
    rgb = np.where((a < 0.97)[..., None], rgb[idx[0], idx[1]], rgb)
    ys, xs = np.where(a > 0.04)
    p = 6
    y0, y1 = max(ys.min() - p, 0), min(ys.max() + p + 1, a.shape[0])
    x0, x1 = max(xs.min() - p, 0), min(xs.max() + p + 1, a.shape[1])
    return Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)])[y0:y1, x0:x1], "RGBA")


for num, name in PICKS.items():
    im = ImageOps.exif_transpose(Image.open(files[num - 1])).convert("RGB")
    out = cut(im, mask(im))
    out.save(os.path.join(OUT, name + ".webp"), quality=88, method=6)
    print(num, name, out.size)
