#!/usr/bin/env python3
"""Generate the mascot SVGs for the three identity directions (F02 BD20, proposals).

Usage: generate.py [<output_dir>]   (default: this script's folder)

Writes <dir>/<pose>.svg and <dir>/head.svg for each direction:
  resibo/   Linaw ("clarity"), a Philippine tarsier
  kaya/     Bitbit ("to carry"), an ant
  kalasag/  Kupkop ("to shelter"), a Philippine pangolin

Original vector artwork drawn in code by the agent on 2026-12-16: no downloaded,
traced or third-party artwork. Each animal is built from shared parts (head, ears
or antennae, body, limbs, tail, prop); a pose changes only the eyes, brows, mouth,
arms, prop and small extras, so every pose stays on-model.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
POSES = ("main", "greet", "empty", "success", "sorry")
OW = 4  # outline width, in units of the 240 x 240 canvas


def n(v):
    s = "%.2f" % v
    return s.rstrip("0").rstrip(".") if "." in s else s


def ell(cx, cy, rx, ry, fill, stroke=None, sw=OW, rot=0, extra=""):
    t = ' transform="rotate(%s %s %s)"' % (n(rot), n(cx), n(cy)) if rot else ""
    s = ' stroke="%s" stroke-width="%s"' % (stroke, n(sw)) if stroke else ""
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"%s%s%s/>' % (n(cx), n(cy), n(rx), n(ry), fill, s, t, extra)


def path(d, fill="none", stroke=None, sw=OW, extra=""):
    s = ' stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"' % (stroke, n(sw)) if stroke else ""
    return '<path d="%s" fill="%s"%s%s/>' % (d, fill, s, extra)


def limb(d, color, width, ink):
    """A tube with an outline: an ink stroke under a narrower coloured stroke."""
    return path(d, stroke=ink, sw=width + 2 * OW) + path(d, stroke=color, sw=width)


def sparkle(cx, cy, r, fill, ink):
    k = r * 0.28
    d = "M%s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sZ" % (
        n(cx), n(cy - r), n(cx + k), n(cy - k), n(cx + r), n(cy), n(cx + k), n(cy + k), n(cx), n(cy + r),
        n(cx - k), n(cy + k), n(cx - r), n(cy), n(cx - k), n(cy - k), n(cx), n(cy - r))
    return path(d, fill=fill, stroke=ink, sw=2.5)


def sweat(cx, cy, ink):
    d = "M%s %sC%s %s %s %s %s %sA7 7 0 1 1 %s %sC%s %s %s %s %s %sZ" % (
        n(cx), n(cy - 12), n(cx + 2), n(cy - 6), n(cx + 7), n(cy - 2), n(cx + 7), n(cy + 3),
        n(cx - 7), n(cy + 3), n(cx - 7), n(cy - 2), n(cx - 2), n(cy - 6), n(cx), n(cy - 12))
    return path(d, fill="#9CCBF2", stroke=ink, sw=2.5) + ell(cx - 2.5, cy + 1, 1.8, 2.6, "#FFFFFF")


def bez(pts, t):
    """A point on a cubic Bézier given as four (x, y) points."""
    (ax, ay), (bx, by), (cx, cy), (dx, dy) = pts
    u = 1 - t
    return (u ** 3 * ax + 3 * u * u * t * bx + 3 * u * t * t * cx + t ** 3 * dx,
            u ** 3 * ay + 3 * u * u * t * by + 3 * u * t * t * cy + t ** 3 * dy)


def taper(segs, w0, w1, steps=24):
    """A filled tube along cubic Bézier segments, tapering from width w0 to w1."""
    pts = []
    for si, seg in enumerate(segs):
        for i in range(steps + (1 if si == len(segs) - 1 else 0)):
            pts.append(bez(seg, i / steps))
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        j = min(i + 1, len(pts) - 1)
        k = max(i - 1, 0)
        dx, dy = pts[j][0] - pts[k][0], pts[j][1] - pts[k][1]
        L = math.hypot(dx, dy) or 1
        w = (w0 + (w1 - w0) * i / (len(pts) - 1)) / 2
        left.append((x - dy / L * w, y + dx / L * w))
        right.append((x + dy / L * w, y - dx / L * w))
    tip = pts[-1]
    d = "M" + "L".join("%s %s" % (n(x), n(y)) for x, y in left)
    d += "Q%s %s %s %s" % (n(tip[0] + (tip[0] - pts[-3][0]) * 1.5), n(tip[1] + (tip[1] - pts[-3][1]) * 1.5), n(right[-1][0]), n(right[-1][1]))
    d += "L" + "L".join("%s %s" % (n(x), n(y)) for x, y in reversed(right)) + "Z"
    return d, pts


def rotg(inner, deg, cx, cy):
    return '<g transform="rotate(%s %s %s)">%s</g>' % (n(deg), n(cx), n(cy), inner) if deg else inner


def svg(vb, title, inner):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" role="img" aria-label="%s">'
            '<title>%s</title>%s</svg>\n' % (vb, title, title, inner))


# ---------------------------------------------------------------- shared face parts

def eyes_big(p, lx, rx, y, r, kind, look=(0, 0)):
    """Large round eyes with an iris (the tarsier's)."""
    ink, out = p["ink"], []
    for i, cx in enumerate((lx, rx)):
        if kind == "happy":
            out.append(path("M%s %sQ%s %s %s %s" % (n(cx - r * .8), n(y + 4), n(cx), n(y - r * .9), n(cx + r * .8), n(y + 4)), stroke=ink, sw=5.5))
            continue
        out.append('<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="%s"/>' % (n(cx), n(y), n(r), p["iris"], ink, n(OW - .5)))
        px, py = cx + look[0], y + look[1]
        out.append('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (n(px), n(py), n(r * .62), p["pupil"]))
        out.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF"/>' % (n(px - r * .3), n(py - r * .34), n(r * .27)))
        out.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF"/>' % (n(px + r * .32), n(py + r * .3), n(r * .12)))
    return "".join(out)


def eyes_dot(p, lx, rx, y, rx_, ry_, kind, look=(0, 0)):
    """Smaller oval eyes (Kupkop the pangolin's)."""
    ink, out = p["ink"], []
    for i, cx in enumerate((lx, rx)):
        if kind == "happy":
            out.append(path("M%s %sQ%s %s %s %s" % (n(cx - rx_ * 1.3), n(y + 3), n(cx), n(y - ry_ * 1.4), n(cx + rx_ * 1.3), n(y + 3)), stroke=ink, sw=5))
            continue
        ex, ey = cx + look[0], y + look[1]
        out.append(ell(ex, ey, rx_, ry_, p["pupil"]))
        out.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF"/>' % (n(ex - rx_ * .32), n(ey - ry_ * .38), n(rx_ * .42)))
        out.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF"/>' % (n(ex + rx_ * .35), n(ey + ry_ * .35), n(rx_ * .18)))
        if kind == "sorry":
            s = -1 if i == 0 else 1
            out.append(path("M%s %sQ%s %s %s %s" % (n(cx - s * rx_ * 1.5), n(y - ry_ * 1.1), n(cx), n(y - ry_ * 1.75), n(cx + s * rx_ * 1.6), n(y - ry_ * .55)), stroke=ink, sw=3))
    return "".join(out)


def brows_worried(p, lx, rx, y, w):
    ink = p["ink"]
    return (path("M%s %sQ%s %s %s %s" % (n(lx - w), n(y + 5), n(lx), n(y + 1), n(lx + w * .9), n(y - 6)), stroke=ink, sw=3.5) +
            path("M%s %sQ%s %s %s %s" % (n(rx + w), n(y + 5), n(rx), n(y + 1), n(rx - w * .9), n(y - 6)), stroke=ink, sw=3.5))


def mouth(p, cx, y, kind, w=12):
    ink = p["ink"]
    if kind == "smile":
        return path("M%s %sQ%s %s %s %sQ%s %s %s %s" % (n(cx - w), n(y), n(cx - w / 2), n(y + 7), n(cx), n(y + 1), n(cx + w / 2), n(y + 7), n(cx + w), n(y)), stroke=ink, sw=3.2)
    if kind == "calm":
        return path("M%s %sQ%s %s %s %s" % (n(cx - w), n(y), n(cx), n(y + 8), n(cx + w), n(y)), stroke=ink, sw=3.4)
    if kind == "open":
        d = "M%s %sQ%s %s %s %sZ" % (n(cx - w * 1.1), n(y - 1), n(cx), n(y + w * 1.7), n(cx + w * 1.1), n(y - 1))
        tongue = "M%s %sQ%s %s %s %sQ%s %s %s %sZ" % (n(cx - w * .55), n(y + w * .95), n(cx), n(y + w * .45), n(cx + w * .55), n(y + w * .95), n(cx), n(y + w * 1.35), n(cx - w * .55), n(y + w * .95))
        return (path(d, fill=p["mouth"], stroke=ink, sw=3.2) +
                '<clipPath id="mclip"><path d="%s"/></clipPath><g clip-path="url(#mclip)">%s</g>' % (d, path(tongue, fill=p["tongue"])))
    if kind == "o":
        return ell(cx, y + 4, w * .36, w * .45, p["mouth"], ink, 3)
    if kind == "sorry":
        return path("M%s %sQ%s %s %s %sQ%s %s %s %s" % (n(cx - w), n(y + 4), n(cx - w / 2), n(y - 1), n(cx), n(y + 3), n(cx + w / 2), n(y + 7), n(cx + w), n(y + 2)), stroke=ink, sw=3.2)
    return ""


def blush(p, lx, rx, y, rx_=10, ry_=6):
    return ell(lx, y, rx_, ry_, p["blush"], extra=' opacity=".7"') + ell(rx, y, rx_, ry_, p["blush"], extra=' opacity=".7"')


POSE_FACE = {
    "main":    dict(eyes="open", mouth="smile", tilt=0, look=(0, 0)),
    "greet":   dict(eyes="open", mouth="open", tilt=-4, look=(0, 0)),
    "empty":   dict(eyes="open", mouth="o", tilt=7, look=(-5, 4)),
    "success": dict(eyes="happy", mouth="open", tilt=0, look=(0, 0)),
    "sorry":   dict(eyes="sorry", mouth="sorry", tilt=-5, look=(0, 2)),
}


# ---------------------------------------------------------------- Linaw, the tarsier (Resibo)

LINAW = dict(ink="#25224F", fur="#CFA57A", fur_dark="#9E7550", face="#F4E6CD", ear_in="#EDB9A4", iris="#E0A43A",
             pupil="#25224F", blush="#F4A3A0", mouth="#7B2E45", tongue="#F08A8A",
             paper="#FFFFFF", rule="#B9B6D8", stamp="#3B3486", spark="#FF8DB8")


def linaw_receipt(p, x, y, w, h, lines=True, stamp=False):
    teeth = int(w // 10)
    step = w / teeth
    d = "M%s %sH%sV%s" % (n(x), n(y), n(x + w), n(y + h))
    for i in range(teeth):
        xr = x + w - i * step
        d += "L%s %sL%s %s" % (n(xr - step / 2), n(y + h + 6), n(xr - step), n(y + h))
    d += "Z"
    out = [path(d, fill=p["paper"], stroke=p["ink"], sw=3.2)]
    if lines:
        for i, ln in enumerate((.62, .45, .55)):
            yy = y + 12 + i * 9
            out.append(path("M%s %sH%s" % (n(x + 8), n(yy), n(x + 8 + (w - 16) * ln)), stroke=p["rule"], sw=3))
            out.append(path("M%s %sH%s" % (n(x + w - 16), n(yy), n(x + w - 8)), stroke=p["rule"], sw=3))
        out.append(path("M%s %sH%s" % (n(x + 8), n(y + h - 8), n(x + w - 8)), stroke=p["ink"], sw=3))
    if stamp:
        cx, cy = x + w / 2, y + h / 2 - 2
        out.append('<g transform="rotate(-12 %s %s)" opacity=".9">%s%s</g>' % (
            n(cx), n(cy), '<circle cx="%s" cy="%s" r="15" fill="none" stroke="%s" stroke-width="3"/>' % (n(cx), n(cy), p["stamp"]),
            path("M%s %sL%s %sL%s %s" % (n(cx - 7), n(cy), n(cx - 2), n(cy + 6), n(cx + 8), n(cy - 6)), stroke=p["stamp"], sw=3.6)))
    return "".join(out)


def linaw_fingers(p, pts, r=4.2):
    return "".join(ell(x, y, r, r * 1.08, p["fur"], p["ink"], 2.6) for x, y in pts)


def linaw_hand(p, x, y, spread=1.0, up=True):
    """An open hand: a small palm and three long fingers with round pads."""
    ink, out = p["ink"], []
    angs = (-40, 0, 40) if up else (140, 180, 220)
    tips = []
    for a in angs:
        ar = math.radians(a * spread - 90)
        tx, ty = x + math.cos(ar) * 15, y + math.sin(ar) * 15
        tips.append((tx, ty))
        out.append(limb("M%s %sL%s %s" % (n(x), n(y), n(tx), n(ty)), p["fur"], 3.4, ink))
    out.append(ell(x, y, 7.5, 7, p["fur"], ink, 3))
    out.append(linaw_fingers(p, tips, 4))
    return "".join(out)


def linaw_head(p, face, ears="up"):
    ink, out = p["ink"], []
    # Ears: large, thin and round, set high; behind the head. Drooped for "sorry".
    if ears == "up":
        for cx, rot in ((54, -26), (186, 26)):
            out.append(ell(cx, 46, 27, 33, p["fur"], ink, OW, rot))
            out.append(ell(cx + (3 if cx < 120 else -3), 49, 16, 21, p["ear_in"], rot=rot))
    else:
        for cx, rot in ((44, -62), (196, 62)):
            out.append(ell(cx, 72, 26, 31, p["fur"], ink, OW, rot))
            out.append(ell(cx + (4 if cx < 120 else -4), 74, 15, 19, p["ear_in"], rot=rot))
    # Head: wide and soft, a little wider at the cheeks.
    out.append(path("M120 30C168 30 196 58 196 98C196 136 164 158 120 158C76 158 44 136 44 98C44 58 72 30 120 30Z", fill=p["fur"], stroke=ink))
    # Tuft
    out.append(path("M108 34Q110 20 118 26Q121 14 128 24Q134 18 134 33", fill=p["fur"], stroke=ink, sw=3.2))
    # Pale "spectacle" mask around the eyes and muzzle.
    out.append(ell(91, 101, 33, 31, p["face"]) + ell(149, 101, 33, 31, p["face"]) + ell(120, 128, 28, 20, p["face"]))
    out.append(blush(p, 66, 174, 130, 9, 5.5))
    out.append(eyes_big(p, 92, 148, 100, 24.5, face["eyes"], face["look"]))
    if face["eyes"] == "sorry":
        out.append(brows_worried(p, 92, 148, 66, 14))
    out.append(path("M114.5 121Q120 117.5 125.5 121Q123.5 127.5 120 127.5Q116.5 127.5 114.5 121Z", fill=ink))
    out.append(mouth(p, 120, 134, face["mouth"], 9))
    return "".join(out)


def linaw(pose):
    p, f = LINAW, dict(POSE_FACE[pose])
    if pose == "success":  # the eyes are what says "tarsier", so they stay open when it celebrates
        f["eyes"] = "open"
    ink, back, front = p["ink"], [], []
    # Tail: long and thin, with a tuft.
    back.append(limb("M154 206C194 216 214 192 207 154", p["fur"], 6, ink))
    back.append(ell(206, 142, 8, 14, p["fur_dark"], ink, 3.2, 8))
    # Body, belly and feet.
    body = (ell(120, 186, 42, 37, p["fur"], ink) + ell(120, 194, 25, 22, p["face"]) +
            ell(97, 221, 20, 9, p["fur"], ink, 3.6) + ell(143, 221, 20, 9, p["fur"], ink, 3.6))
    if pose == "main":
        back.append(limb("M86 182Q74 166 90 156", p["fur"], 8, ink) + limb("M154 182Q166 166 150 156", p["fur"], 8, ink))
        front.append(linaw_receipt(p, 86, 152, 68, 54))
        front.append(linaw_fingers(p, [(86, 158), (92, 154), (99, 156)]) + linaw_fingers(p, [(154, 158), (148, 154), (141, 156)]))
    elif pose == "greet":
        back.append(limb("M156 176Q182 166 184 136", p["fur"], 8, ink))
        front.append(linaw_hand(p, 185, 128, 1.0))
        front.append(limb("M86 180Q74 196 90 206", p["fur"], 8, ink) + ell(93, 207, 7, 6.5, p["fur"], ink, 3))
    elif pose == "empty":
        back.append(limb("M86 182Q74 168 90 160", p["fur"], 8, ink) + limb("M154 182Q166 168 150 160", p["fur"], 8, ink))
        front.append(linaw_receipt(p, 86, 156, 68, 50, lines=False))
        front.append(linaw_fingers(p, [(86, 162), (92, 158), (99, 160)]) + linaw_fingers(p, [(154, 162), (148, 158), (141, 160)]))
        # "Nothing here yet": three dots in a small speech bubble, like the logo's.
        front.append(path("M14 102C14 92 20 88 30 88H54C64 88 70 92 70 102C70 112 64 116 54 116H44L36 126L37 116H30C20 116 14 112 14 102Z", fill=p["paper"], stroke=ink, sw=3))
        front.append("".join('<circle cx="%s" cy="102" r="3.6" fill="%s"/>' % (n(x), ink) for x in (30, 42, 54)))
    elif pose == "success":
        back.append(limb("M86 176Q62 160 60 132", p["fur"], 8, ink) + limb("M154 176Q178 160 180 132", p["fur"], 8, ink))
        front.append(linaw_hand(p, 59, 124, 1.0) + linaw_hand(p, 181, 124, 1.0))
        front.append(linaw_receipt(p, 92, 170, 56, 36, lines=False, stamp=True))
        front.append(sparkle(28, 74, 11, p["spark"], ink) + sparkle(214, 90, 9, p["spark"], ink) + sparkle(200, 40, 7, p["spark"], ink))
    elif pose == "sorry":
        front.append(limb("M156 176Q190 150 182 104", p["fur"], 8, ink))
        front.append(linaw_hand(p, 180, 98, .8))
        front.append(limb("M86 180Q74 196 90 206", p["fur"], 8, ink) + ell(93, 207, 7, 6.5, p["fur"], ink, 3))
        front.append(sweat(40, 106, ink))
    head = rotg(linaw_head(p, f, "down" if pose == "sorry" else "up"), f["tilt"], 120, 150)
    # Arms and props are drawn after the head; in the sorry pose the hand scratches the back of the head.
    return "".join(back) + body + head + "".join(front)


def linaw_head_only():
    return linaw_head(LINAW, POSE_FACE["main"])


# ---------------------------------------------------------------- Bitbit, the ant (Kaya Natin)
# Kaya Natin had a carabao first; it was dropped on 2026-12-16 because a Philippine bookkeeping app (Lista) introduced
# a carabao mascot in 2023 with nearly the same yellow and charcoal (F02 BD20 survey).

BITBIT = dict(ink="#262B33", body="#C8613A", body_dark="#9C4426", shine="#FFFFFF", pupil="#262B33", blush="#F7A58A",
              mouth="#6E2330", tongue="#F08A8A", mango="#FFC23D", paper="#FFFFFF", rule="#C9CDD4", spark="#FFC23D")


def eyes_white(p, lx, rx, y, rx_, ry_, kind, look=(0, 0)):
    """Big white eyes with dark pupils (the ant's)."""
    ink, out = p["ink"], []
    for cx in (lx, rx):
        if kind == "happy":
            out.append(path("M%s %sQ%s %s %s %s" % (n(cx - rx_), n(y + 4), n(cx), n(y - ry_ * 1.05), n(cx + rx_), n(y + 4)), stroke=ink, sw=5.5))
            continue
        out.append(ell(cx, y, rx_, ry_, "#FFFFFF", ink, 3.4))
        px, py = cx + look[0] * .8, y + 2 + look[1] * .8
        out.append(ell(px, py, rx_ * .62, ry_ * .64, p["pupil"]))
        out.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF"/>' % (n(px - rx_ * .2), n(py - ry_ * .26), n(rx_ * .24)))
        out.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF"/>' % (n(px + rx_ * .22), n(py + ry_ * .24), n(rx_ * .1)))
    return "".join(out)


def bitbit_folder(p, cx, top, w, h, rot=0, check=False, papers=True):
    ink, x = p["ink"], cx - w / 2
    out = [path("M%s %sh%sl6 -9h%sl6 9h%sv%sh-%sZ" % (n(x + 2), n(top + 9), n(w * .12), n(w * .28), n(w * .6 - 14), n(h - 9), n(w - 4)), fill="#E5A92E", stroke=ink, sw=3.2)]
    if papers:
        for dx, r, ln in ((-10, -7, .5), (9, 6, .62), (0, -1, .7)):
            px, pw = cx - w * .36 + dx, w * .72
            sheet = path("M%s %sh%sv%sh-%sZ" % (n(px), n(top + 1), n(pw), n(h * .6), n(pw)), fill=p["paper"], stroke=ink, sw=2.6)
            sheet += path("M%s %sH%s" % (n(px + 8), n(top + 10), n(px + 8 + (pw - 16) * ln)), stroke=p["rule"], sw=2.6)
            out.append('<g transform="rotate(%s %s %s)">%s</g>' % (n(r), n(px + pw / 2), n(top + h * .4), sheet))
    out.append(path("M%s %sH%sl-3 %sH%sZ" % (n(x), n(top + h * .36), n(x + w), n(h * .64), n(x + 3)), fill=p["mango"], stroke=ink, sw=3.2))
    if check:
        out.append(path("M%s %sl7 7l13 -13" % (n(cx - 10), n(top + h * .64)), stroke=ink, sw=4.5))
    g = "".join(out)
    return '<g transform="rotate(%s %s %s)">%s</g>' % (n(rot), n(cx), n(top + h / 2), g) if rot else g


def bitbit_antennae(p, mode):
    ink, out = p["ink"], []
    for s in (-1, 1):
        def X(v):
            return n(120 + s * (v - 120))
        if mode == "out":      # short, in front of a load held overhead
            d, tip = "M%s 76Q%s 62 %s 54" % (X(108), X(104), X(94)), (94, 54)
        elif mode == "down":   # short and wilted, for an apology
            d, tip = "M%s 76Q%s 54 %s 66" % (X(108), X(96), X(82)), (82, 66)
        else:                  # up
            d, tip = "M%s 76Q%s 48 %s 36" % (X(106), X(100), X(84)), (84, 36)
        out.append(path(d, stroke=ink, sw=4.2))
        # The tips are small and dark, so they never read as a second pair of hands.
        out.append(ell(float(X(tip[0])), tip[1], 5.2, 5.2, ink))
    return "".join(out)


def bitbit_head(p, face, antennae="up"):
    ink, out = p["ink"], [bitbit_antennae(p, antennae)]
    out.append(path("M120 70C162 70 180 96 180 122C180 152 156 170 120 170C84 170 60 152 60 122C60 96 78 70 120 70Z", fill=p["body"], stroke=ink))
    out.append(blush(p, 78, 162, 146, 9, 5.5))
    out.append(eyes_white(p, 99, 141, 120, 14, 17, face["eyes"], face["look"]))
    if face["eyes"] == "sorry":
        out.append(brows_worried(p, 99, 141, 94, 11))
    out.append(mouth(p, 120, 148, face["mouth"], 9))
    return "".join(out)


def bitbit(pose):
    p, f = BITBIT, dict(POSE_FACE[pose])
    ink, back, front = p["ink"], [], []
    # Abdomen behind a small thorax; two arms and two legs, so the figure stays readable when small.
    back.append(ell(158, 204, 34, 25, p["body"], ink, OW, -18))
    back.append(path("M150 186Q160 204 152 224M168 182Q178 200 172 220", stroke=p["body_dark"], sw=3.4))
    legs = limb("M110 204L102 226", p["body"], 7, ink) + limb("M130 204L138 226", p["body"], 7, ink)
    legs += ell(99, 228, 10, 6, p["body"], ink, 3.2) + ell(141, 228, 10, 6, p["body"], ink, 3.2)
    body = legs + ell(120, 192, 25, 20, p["body"], ink)
    hand = lambda x, y: ell(x, y, 7, 7, p["body"], ink, 3.2)
    antennae = "up"
    if pose in ("main", "success", "empty"):
        antennae = "out"
        back.append(limb("M100 186Q62 156 50 74", p["body"], 7, ink) + limb("M140 186Q178 156 190 74", p["body"], 7, ink))
        if pose == "empty":  # lifts an empty folder and looks up at it: nothing to carry yet
            f.update(look=(0, -5), tilt=-4)
            back.append(bitbit_folder(p, 120, 18, 176, 56, -8, papers=False))
        else:
            back.append(bitbit_folder(p, 120, 14, 176, 60, -3, check=(pose == "success"), papers=(pose == "main")))
        back.append(hand(50, 74) + hand(190, 68))
        if pose == "success":
            front.append(sparkle(24, 112, 11, p["spark"], ink) + sparkle(218, 124, 9, p["spark"], ink) + sparkle(210, 96, 6, p["spark"], ink))
    elif pose == "greet":
        back.append(limb("M140 184Q178 168 184 128", p["body"], 7, ink))
        front.append(hand(184, 122) + path("M196 108Q206 100 212 112M198 94Q214 82 222 102", stroke=ink, sw=2.6, extra=' opacity=".55"'))
        front.append(limb("M100 186Q82 200 92 212", p["body"], 7, ink) + hand(94, 212))
    elif pose == "sorry":
        antennae = "down"
        front.append(limb("M140 184Q190 172 184 140", p["body"], 7, ink) + hand(183, 134))
        front.append(limb("M100 186Q82 200 92 212", p["body"], 7, ink) + hand(94, 212))
        front.append(sweat(44, 112, ink))
    head = rotg(bitbit_head(p, f, antennae), f["tilt"], 120, 170)
    return "".join(back) + body + head + "".join(front)


def bitbit_head_only():
    return bitbit_head(BITBIT, POSE_FACE["main"])


# ---------------------------------------------------------------- Kupkop, the pangolin (Kalasag)

KUPKOP = dict(ink="#15323A", scale="#9C8A60", scale_hi="#BDAE86", scale_edge="#685836", skin="#F5E3CB", nose="#4E3A3A",
              pupil="#15323A", blush="#F2A08F", mouth="#7A3A3A", tongue="#F08A8A", folder="#2E7D86", paper="#FFFFFF", rule="#B9D3D6", claw="#EFE2CC", spark="#8ED3C2")


def scale_rows(p, clip_id, clip_d, top, bottom, w=30, step=18):
    """Scales as a shingled pattern inside a clip: a base fill, then staggered rows of pointed arcs, each with a
    pale ridge. Only the lower edge of a scale shows, as on a pine cone or a pangolin."""
    inner, y, r = [path("M0 0H240V240H0Z", fill=p["scale"])], top, 0
    while y <= bottom:
        x0 = -w / 2 if r % 2 else 0
        x = x0
        edge = ""
        while x <= 240 + w:
            a, b = x - w / 2, x + w / 2
            edge += "M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %s" % (
                n(a), n(y), n(a + w * .06), n(y + step * .55), n(x - w * .2), n(y + step * .8), n(x), n(y + step),
                n(x + w * .2), n(y + step * .8), n(b - w * .06), n(y + step * .55), n(b), n(y))
            inner.append(path("M%s %sL%s %s" % (n(x), n(y + step * .2), n(x), n(y + step * .62)), stroke=p["scale_hi"], sw=2.6))
            x += w
        inner.append(path(edge, stroke=p["scale_edge"], sw=2.8))
        y += step
        r += 1
    return '<clipPath id="%s"><path d="%s"/></clipPath><g clip-path="url(#%s)">%s</g>' % (clip_id, clip_d, clip_id, "".join(inner))


def kupkop_claws(p, x, y, ang=90):
    out = []
    for da in (-30, 0, 30):
        a = math.radians(ang + da)
        d = "M%s %sL%s %s" % (n(x + math.cos(a) * 5), n(y + math.sin(a) * 5), n(x + math.cos(a) * 12), n(y + math.sin(a) * 12))
        out.append(path(d, stroke=p["ink"], sw=6.6) + path(d, stroke=p["claw"], sw=2.8))
    return "".join(out)


def kupkop_paw(p, x, y, ang=90, r=8):
    return kupkop_claws(p, x, y, ang) + ell(x, y, r, r * .92, p["skin"], p["ink"], 3.2)


def kupkop_folder(p, x, y, w, h, rot=0, paper=True):
    cx, cy = x + w / 2, y + h / 2
    inner = ""
    if paper:
        inner += path("M%s %sh%sv%sh-%sZ" % (n(x + 6), n(y - 8), n(w - 14), n(h), n(w - 14)), fill=p["paper"], stroke=p["ink"], sw=2.8)
        inner += path("M%s %sH%sM%s %sH%s" % (n(x + 12), n(y - 1), n(x + w - 18), n(x + 12), n(y + 6), n(x + w - 26)), stroke=p["rule"], sw=2.6)
    inner += path("M%s %sh%sl5 -6h12l5 6h%sv%sh-%sZ" % (n(x), n(y + 8), n(w * .5), n(w * .5 - 22), n(h - 8), n(w)), fill=p["folder"], stroke=p["ink"], sw=3.2)
    return '<g transform="rotate(%s %s %s)">%s</g>' % (n(rot), n(cx), n(cy), inner) if rot else inner


# The head is round at the crown and narrows to a small snout, so the face reads as a pangolin's, not a bear's.
HEAD_KUPKOP = "M120 38C162 38 186 64 186 100C186 136 160 160 120 160C80 160 54 136 54 100C54 64 78 38 120 38Z"
FACE_KUPKOP = "M120 84C146 84 160 100 160 118C160 140 142 152 120 152C98 152 80 140 80 118C80 100 94 84 120 84Z"
SNOUT_KUPKOP = "M110 130C110 121 130 121 130 130C130 138 126 144 120 144C114 144 110 138 110 130Z"


def kupkop_head(p, face):
    ink, out = p["ink"], []
    # A hood of scales covers the whole head, shingled from the crown down; the face looks out of it.
    out.append(scale_rows(p, "hoodclip", HEAD_KUPKOP, 30, 170, 32, 19))
    out.append(path(HEAD_KUPKOP, stroke=ink))
    out.append(path(FACE_KUPKOP, fill=p["skin"], stroke=ink, sw=3.4))
    out.append(blush(p, 92, 148, 128, 8, 5))
    out.append(eyes_dot(p, 103, 137, 112, 7, 9, face["eyes"], face["look"]))
    if face["eyes"] == "sorry":
        out.append(brows_worried(p, 103, 137, 98, 8))
    # A short snout that ends inside the face, with the nose at its tip and a small mouth under it, so the nose
    # never reads as an open mouth.
    out.append(path(SNOUT_KUPKOP, fill=p["skin"], stroke=ink, sw=3))
    out.append(ell(120, 139.5, 5.4, 3.6, p["nose"]) + ell(118.4, 138.4, 1.7, 1, "#FFFFFF", extra=' opacity=".6"'))
    out.append(mouth(p, 120, 147, face["mouth"], 5))
    return "".join(out)


BODY_KUPKOP = "M120 146C160 146 172 172 172 192C172 214 150 226 120 226C90 226 68 214 68 192C68 172 80 146 120 146Z"
TAIL_KUPKOP = (((160, 210), (194, 228), (222, 218), (226, 190)), ((226, 190), (229, 172), (222, 160), (210, 156)))


def kupkop_tail(p):
    d, pts = taper(TAIL_KUPKOP, 28, 6)
    out = [path(d, fill=p["scale"], stroke=p["ink"], sw=OW)]
    # Scale edges across the tail, each a curve bowed towards the tip.
    for i in range(8, len(pts) - 5, 6):
        (x, y), (x2, y2) = pts[i], pts[i + 1]
        L = math.hypot(x2 - x, y2 - y) or 1
        ux, uy = (x2 - x) / L, (y2 - y) / L
        w = (28 + (6 - 28) * i / (len(pts) - 1)) / 2 - 3
        out.append(path("M%s %sQ%s %s %s %s" % (n(x - uy * w - ux * 3), n(y + ux * w - uy * 3), n(x + ux * 7), n(y + uy * 7),
                                                 n(x + uy * w - ux * 3), n(y - ux * w - uy * 3)), stroke=p["scale_edge"], sw=2.6))
    return "".join(out)


def kupkop(pose):
    p, f = KUPKOP, POSE_FACE[pose]
    ink, back, front = p["ink"], [], []
    feet = ell(100, 224, 15, 8, p["skin"], ink, 3.4) + ell(140, 224, 15, 8, p["skin"], ink, 3.4)
    body = kupkop_tail(p) + feet + scale_rows(p, "bodyclip", BODY_KUPKOP, 140, 230, 30, 18)
    body += path(BODY_KUPKOP, stroke=ink) + ell(120, 197, 25, 25, p["skin"], ink, 3)
    if pose == "main":
        front.append(kupkop_folder(p, 94, 168, 52, 40, -6))
        front.append(limb("M76 180Q78 198 96 196", p["scale"], 9, ink) + kupkop_paw(p, 98, 194, 0) +
                     limb("M164 180Q162 198 144 192", p["scale"], 9, ink) + kupkop_paw(p, 142, 190, 180))
    elif pose == "greet":
        front.append(kupkop_folder(p, 92, 172, 48, 38, -8))
        front.append(limb("M76 180Q78 198 96 198", p["scale"], 9, ink) + kupkop_paw(p, 98, 196, 0))
        back.append(limb("M150 184Q186 166 186 134", p["scale"], 9, ink))
        front.append(kupkop_paw(p, 186, 128, -90) + path("M176 110Q186 102 196 110M172 102Q186 90 200 102", stroke=ink, sw=2.6, extra=' opacity=".55"'))
    elif pose == "empty":
        front.append(path("M92 178L104 208H136L148 178Z", fill=p["paper"], stroke=ink, sw=3) +
                     path("M88 178L100 210H140L152 178L140 192H100Z", fill=p["folder"], stroke=ink, sw=3.2))
        front.append(limb("M76 180Q76 196 90 196", p["scale"], 9, ink) + kupkop_paw(p, 92, 194, 0) +
                     limb("M164 180Q164 196 150 196", p["scale"], 9, ink) + kupkop_paw(p, 148, 194, 180))
    elif pose == "success":
        back.append(limb("M90 184Q56 168 56 136", p["scale"], 9, ink) + limb("M150 184Q184 168 184 136", p["scale"], 9, ink))
        front.append(kupkop_paw(p, 56, 128, -90) + kupkop_paw(p, 184, 128, -90))
        front.append(kupkop_folder(p, 96, 174, 48, 36, 0, paper=False) + path("M110 192l6 6l12 -12", stroke=p["paper"], sw=4.5))
        front.append(sparkle(26, 74, 11, p["spark"], ink) + sparkle(206, 46, 8, p["spark"], ink) + sparkle(30, 30, 7, p["spark"], ink))
    elif pose == "sorry":
        front.append(kupkop_folder(p, 92, 172, 48, 38, -8))
        front.append(limb("M76 180Q78 198 96 198", p["scale"], 9, ink) + kupkop_paw(p, 98, 196, 0))
        front.append(limb("M164 180Q194 152 182 114", p["scale"], 9, ink) + kupkop_paw(p, 180, 108, -100))
        front.append(sweat(46, 112, ink))
    head = rotg(kupkop_head(p, f), f["tilt"], 120, 150)
    return "".join(back) + body + head + "".join(front)


def kupkop_head_only():
    return kupkop_head(KUPKOP, POSE_FACE["main"])


# ---------------------------------------------------------------- write

CHARACTERS = {
    "resibo": ("Linaw the tarsier", linaw, linaw_head_only, LINAW, "18 0 204 166"),
    "kaya": ("Bitbit the ant", bitbit, bitbit_head_only, BITBIT, "50 24 140 150"),
    "kalasag": ("Kupkop the pangolin", kupkop, kupkop_head_only, KUPKOP, "46 30 148 150"),
}
POSE_TITLE = {"main": "", "greet": " waving hello", "empty": " finding nothing yet", "success": " celebrating", "sorry": " apologising"}


def write(folder, name, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)


for key, (title, draw, head, pal, head_vb) in CHARACTERS.items():
    folder = os.path.join(OUT, key)
    for pose in POSES:
        write(folder, pose + ".svg", svg("0 0 240 240", title + POSE_TITLE[pose], draw(pose)))
    write(folder, "head.svg", svg(head_vb, title, head()))
print("wrote", ", ".join(CHARACTERS))
