"""Klipper ut ett plagg så som det sitter på mallhunden eller mallkatten.

Jämför mallfotot utan plagg med en bild där mallen bär plagget, i samma ställning och
samma storlek. Resultatet är en genomskinlig bild i mallfotots storlek, med plaggets
egen skugga, redo att laddas upp i Shopify-fältet tufsa.sitter_pa.

    pip install numpy scipy opencv-python-headless
    python3 verktyg/plagg-pa.py assets/img/ai-doris-fore.webp med-plagg.webp ut.webp

Titta alltid på resultatet. Blev något fel:
    --hel              plagg utan öppningar (täcken, jackor): fyll alla hål
    --vin 2.2          plagg i nästan samma färg som pälsen: lägre värde tar med mer
    --lo 9 --hi 22     mindre skillnad mellan bilderna: lägre värden tar med mer
    --med x,y x,y x,y  en yta som ska vara med (får anges flera gånger)
    --bort x,y x,y x,y en yta som inte ska vara med (får anges flera gånger)
"""
import argparse
import sys

import cv2
import numpy as np
from scipy import ndimage as ndi


def las(p):
    b = cv2.imread(p, cv2.IMREAD_COLOR)
    if b is None:
        sys.exit("Kan inte läsa bilden: " + p)
    return b


def linjar(b):
    x = b.astype(np.float32) / 255
    return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)


def yta(form, punkter):
    z = np.zeros(form, np.uint8)
    for p in punkter:
        cv2.fillPoly(z, [np.array(p, np.int32)], 1)
    return z > 0


def bitar(m, minst, hal):
    """Släpper småskräp och fyller små hål."""
    lb, n = ndi.label(m)
    if not n:
        sys.exit("Hittar inget plagg. Är bilderna lika stora och i samma ställning? Prova lägre --lo och --hi.")
    ar = ndi.sum(m, lb, range(n + 1))
    m = np.isin(lb, [i for i in range(1, n + 1) if ar[i] >= max(minst, ar[1:].max() * .03)])
    inv, n = ndi.label(~m)
    ar = ndi.sum(~m, inv, range(n + 1))
    return m | np.isin(inv, [i for i in range(1, n + 1) if ar[i] < hal])


def skillnad(fore, efter, lo, hi):
    a, b = (cv2.cvtColor(x, cv2.COLOR_BGR2LAB).astype(np.float32) for x in (fore, efter))
    d = b - a
    d -= np.median(d.reshape(-1, 3), 0)  # jämna ut små ljusskillnader mellan bilderna
    v = np.sqrt((d[..., 0] * .75) ** 2 + (d[..., 1] * 1.5) ** 2 + (d[..., 2] * 1.3) ** 2)
    v = cv2.GaussianBlur(v, (0, 0), 1.1)
    lb, n = ndi.label(v > lo)
    kvar = np.zeros(n + 1, bool)
    kvar[np.unique(lb[v > hi])] = True
    kvar[0] = False
    m = cv2.morphologyEx(kvar[lb].astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    return bitar(m > 0, 900, 350)


def plagg(fore, efter, o):
    form = fore.shape[:2]
    bort, med = yta(form, o.bort), yta(form, o.med)
    m = skillnad(fore, efter, o.lo, o.hi) & ~bort
    a, b = cv2.GaussianBlur(linjar(fore), (0, 0), 1.4), cv2.GaussianBlur(linjar(efter), (0, 0), 1.0)
    na, nb = np.linalg.norm(a, axis=-1), np.linalg.norm(b, axis=-1)
    vinkel = np.degrees(np.arccos(np.clip((a * b).sum(-1) / (na * nb + 1e-6), 0, 1)))
    ljus = nb / (na + 1e-6)
    # samma kulör men mörkare är skugga på pälsen, inte plagg
    s = (m & ((vinkel > o.vin) | (ljus < .16) | (ljus > 1.7))) | med
    if o.hel:
        s = ndi.binary_fill_holes(s)
    s = cv2.morphologyEx(s.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    s = cv2.morphologyEx(s, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    s = bitar(s > 0, 500, 500)
    # GrabCut finjusterar kanten
    g = np.full(form, cv2.GC_BGD, np.uint8)
    ut = ndi.binary_dilation(s, iterations=5)
    g[ut], g[s] = cv2.GC_PR_BGD, cv2.GC_PR_FGD
    g[ndi.binary_erosion(s, iterations=5) | med] = cv2.GC_FGD
    g[bort] = cv2.GC_BGD
    ys, xs = np.where(ut)
    r = np.s_[max(0, ys.min() - 30):ys.max() + 30, max(0, xs.min() - 30):xs.max() + 30]
    gg = g[r].copy()
    cv2.grabCut(efter[r], gg, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    f = np.zeros(form, bool)
    f[r] = (gg == cv2.GC_FGD) | (gg == cv2.GC_PR_FGD)
    f = bitar(ndi.binary_opening(f), 500, 300)
    if o.hel:
        f = ndi.binary_fill_holes(f)
    al = cv2.GaussianBlur(ndi.binary_erosion(f).astype(np.float32), (0, 0), 1.1)
    # skuggan närmast plagget följer med, så att det ligger an mot pälsen
    nara = np.clip(1 - ndi.distance_transform_edt(~f) / 34, 0, 1)
    sk = cv2.GaussianBlur((np.clip(1 - ljus, 0, .7) * (vinkel < o.vin + 3) * ~f * nara).astype(np.float32), (0, 0), 2.2)
    sk[sk < .05] = 0
    return al, sk


def bild(efter, al, sk):
    im = efter.astype(np.float32)
    ut = np.clip(al + sk * .85 * (1 - al), 0, 1)
    # färgen i kanten hämtas inifrån plagget, så att ingen päls lyser igenom
    inne = (al > .9).astype(np.float32)
    w = cv2.GaussianBlur(inne, (0, 0), 4)
    fyll = cv2.GaussianBlur(im * inne[..., None], (0, 0), 4) / np.maximum(w[..., None], 1e-3)
    kant = (al < .9) & (w > .02)
    im[kant] = fyll[kant]
    rgb = np.where(ut[..., None] > 0, im * (al / np.maximum(ut, 1e-4))[..., None], 0)
    return np.clip(np.dstack([rgb, ut * 255]), 0, 255).astype(np.uint8)


def punkter(l):
    try:
        p = [tuple(int(v) for v in x.split(",")) for x in l]
    except ValueError:
        sys.exit("Skriv punkterna som x,y x,y x,y")
    if len(p) < 3 or any(len(x) != 2 for x in p):
        sys.exit("En yta behöver minst tre punkter: x,y x,y x,y")
    return p


if __name__ == "__main__":
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    q.add_argument("fore")
    q.add_argument("efter")
    q.add_argument("ut")
    q.add_argument("--lo", type=float, default=12)
    q.add_argument("--hi", type=float, default=30)
    q.add_argument("--vin", type=float, default=9)
    q.add_argument("--hel", action="store_true")
    q.add_argument("--med", nargs="+", action="append", default=[])
    q.add_argument("--bort", nargs="+", action="append", default=[])
    o = q.parse_args()
    o.med, o.bort = [punkter(x) for x in o.med], [punkter(x) for x in o.bort]
    fore, efter = las(o.fore), las(o.efter)
    if fore.shape != efter.shape:
        sys.exit("Bilderna är olika stora: %dx%d och %dx%d" % (fore.shape[1], fore.shape[0], efter.shape[1], efter.shape[0]))
    al, sk = plagg(fore, efter, o)
    cv2.imwrite(o.ut, bild(efter, al, sk), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print("Klart: %s. Plagget täcker %.1f %% av bilden." % (o.ut, (al > .5).mean() * 100))
