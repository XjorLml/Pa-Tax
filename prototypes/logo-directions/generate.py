#!/usr/bin/env python3
"""Generate the Tax Buddy logo SVGs.

Usage: generate.py <directions_dir> [<adopted_assets_dir>]

The first folder receives the four directions. The second, when given, receives
the adopted identity (direction D) under the file names the prototype and the
site use: prototypes/assets, then copied to src/TaxBuddy.Web/wwwroot/images.
"""
import math
import os
import sys

OUT = sys.argv[1]

FOREST, INK, PAPER = "#245C46", "#1E332C", "#F7F7F2"
SAGE, SAGE_TEXT, DEEP = "#B7D8A4", "#EEF1E7", "#111C18"

# Wordmark "Tax Buddy": original monoline letterforms, centre lines.
# Cap top y=8, x-height y=18, baseline y=40, descender y=50.
# Directions A and B: one path, weight 4.6, width 0..223.
WORD = (
    "M0 8H24M12 8V40"                                   # T
    "M44 29A11 11 0 1 0 22 29A11 11 0 1 0 44 29M44 18V40"  # a
    "M52 18L72 40M72 18L52 40"                          # x
    "M88 8V40M88 8H97A7.5 7.5 0 0 1 97 23H88M97 23H99A8.5 8.5 0 0 1 99 40H88"  # B
    "M116 18V30A10 10 0 0 0 136 30V18M136 30V40"        # u
    "M166 29A11 11 0 1 0 144 29A11 11 0 1 0 166 29M166 6V40"  # d
    "M196 29A11 11 0 1 0 174 29A11 11 0 1 0 196 29M196 6V40"  # d
    "M203 18L213 40M223 18L208.5 50"                    # y
)
# Direction C (the adopted identity): heavier weight 5.4, re-spaced, split into
# two words so each can take its own colour. Width 0..227. Since 2026-11-19 the
# letters are filled outlines, not strokes: each stroke of a letter is written as
# its own closed shape (a capsule, a ring or a half ring), all wound the same way,
# so a non-zero fill paints their union. The shapes overlap; they are not merged.
C_WEIGHT = 5.4
C_TAX = [
    ("line", 0, 8, 24, 8), ("line", 12, 8, 12, 40),                              # T
    ("ring", 33.5, 29, 11), ("line", 44.5, 18, 44.5, 40),                        # a
    ("line", 53.5, 18, 73.5, 40), ("line", 73.5, 18, 53.5, 40),                  # x
]
C_BUDDY = [
    ("line", 88.5, 8, 88.5, 40), ("line", 88.5, 8, 97.5, 8), ("half", 97.5, 15.5, 7.5, "right"),
    ("line", 88.5, 23, 99.5, 23), ("half", 99.5, 31.5, 8.5, "right"), ("line", 88.5, 40, 99.5, 40),  # B
    ("line", 117, 18, 117, 30), ("half", 127, 30, 10, "bottom"), ("line", 137, 18, 137, 40),         # u
    ("ring", 157, 29, 11), ("line", 168, 6, 168, 40),                            # d
    ("ring", 188, 29, 11), ("line", 199, 6, 199, 40),                            # d
    ("line", 207, 18, 217, 40), ("line", 227, 18, 212.5, 50),                    # y
]


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def outline(shapes, weight):
    """Outline path for monoline letters. Every shape runs anticlockwise on screen; holes run clockwise."""
    r = weight / 2
    d = []
    for kind, *a in shapes:
        if kind == "line":  # a capsule: the stroke of one straight line with round caps
            x1, y1, x2, y2 = a
            length = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
            nx, ny = -(y2 - y1) / length * r, (x2 - x1) / length * r
            d.append(f"M{n(x1 + nx)} {n(y1 + ny)}L{n(x2 + nx)} {n(y2 + ny)}A{n(r)} {n(r)} 0 0 0 {n(x2 - nx)} {n(y2 - ny)}"
                     f"L{n(x1 - nx)} {n(y1 - ny)}A{n(r)} {n(r)} 0 0 0 {n(x1 + nx)} {n(y1 + ny)}Z")
        elif kind == "ring":  # the stroke of a full circle
            cx, cy, rad = a
            o, i = rad + r, rad - r
            d.append(f"M{n(cx + o)} {n(cy)}A{n(o)} {n(o)} 0 1 0 {n(cx - o)} {n(cy)}A{n(o)} {n(o)} 0 1 0 {n(cx + o)} {n(cy)}Z"
                     f"M{n(cx + i)} {n(cy)}A{n(i)} {n(i)} 0 1 1 {n(cx - i)} {n(cy)}A{n(i)} {n(i)} 0 1 1 {n(cx + i)} {n(cy)}Z")
        elif kind == "arc":  # the stroke of a circular arc, clockwise on screen from a1 to a2 degrees; flat ends
            cx, cy, rad, a1, a2 = a
            o, i = rad + r, rad - r
            at_ = lambda rr, t: f"{n(cx + rr * math.cos(math.radians(t)))} {n(cy + rr * math.sin(math.radians(t)))}"
            big = int(a2 - a1 > 180)
            d.append(f"M{at_(o, a2)}A{n(o)} {n(o)} 0 {big} 0 {at_(o, a1)}L{at_(i, a1)}A{n(i)} {n(i)} 0 {big} 1 {at_(i, a2)}Z")
        else:  # the stroke of a half circle; the lines it joins cover its flat ends
            cx, cy, rad, side = a
            o, i = rad + r, rad - r
            if side == "right":  # from the top, round the right, to the bottom
                d.append(f"M{n(cx)} {n(cy + o)}A{n(o)} {n(o)} 0 0 0 {n(cx)} {n(cy - o)}L{n(cx)} {n(cy - i)}"
                         f"A{n(i)} {n(i)} 0 0 1 {n(cx)} {n(cy + i)}Z")
            else:  # bottom: from the right, under, to the left
                d.append(f"M{n(cx - o)} {n(cy)}A{n(o)} {n(o)} 0 0 0 {n(cx + o)} {n(cy)}L{n(cx + i)} {n(cy)}"
                         f"A{n(i)} {n(i)} 0 0 1 {n(cx - i)} {n(cy)}Z")
    return "".join(d)


WORD_TAX = outline(C_TAX, C_WEIGHT)
WORD_BUDDY = outline(C_BUDDY, C_WEIGHT)


def stroke(d, color, tx, ty, s, weight):
    return (f'<path transform="translate({tx} {ty}) scale({s})" d="{d}" fill="none" '
            f'stroke="{color}" stroke-width="{weight}" stroke-linecap="round" stroke-linejoin="round"/>')


def word(colors, tx, ty, s):
    return stroke(WORD, colors[0], tx, ty, s, 4.6)


def word_c(colors, tx, ty, s):
    return "".join(f'<path transform="translate({tx} {ty}) scale({s})" fill="{c}" d="{d}"/>'
                   for c, d in ((colors[0], WORD_TAX), (colors[1], WORD_BUDDY)))


def rr(x, y, w, h, r):
    """Rounded rectangle as a path."""
    return (f"M{x + r} {y}H{x + w - r}A{r} {r} 0 0 1 {x + w} {y + r}V{y + h - r}"
            f"A{r} {r} 0 0 1 {x + w - r} {y + h}H{x + r}A{r} {r} 0 0 1 {x} {y + h - r}"
            f"V{y + r}A{r} {r} 0 0 1 {x + r} {y}Z")


# ---- Symbols on a 48 grid. Each returns SVG markup for (main colour, accent colour).
def sym_a(c, accent):
    body = ("M13 5H28V16H39V33A4 4 0 0 1 35 37H22L13 45V37A4 4 0 0 1 9 33V9A4 4 0 0 1 13 5Z"
            "M16.5 11H22.5A1.5 1.5 0 0 1 22.5 14H16.5A1.5 1.5 0 0 1 16.5 11Z"
            "M16.5 20H31.5A1.5 1.5 0 0 1 31.5 23H16.5A1.5 1.5 0 0 1 16.5 20Z"
            "M16.5 27H31.5A1.5 1.5 0 0 1 31.5 30H16.5A1.5 1.5 0 0 1 16.5 27Z")
    flap = "M30 5L39 14H32A2 2 0 0 1 30 12Z"
    return (f'<path fill="{c}" fill-rule="evenodd" d="{body}"/>'
            f'<path fill="{accent}" d="{flap}"/>')


def sym_b(c, accent):
    left = "M10 11H15C19 11 22 13 22 17V37C20.5 35 18 34 16 34L9 40.5V34A3 3 0 0 1 6 31V15A4 4 0 0 1 10 11Z"
    right = "M38 11.5H33C29.2 11.5 26.5 13.5 26.5 17.2V36.3C28 34.5 30 33.5 32 33.5L38.5 39.8V33.5A3 3 0 0 0 41.5 30.5V15A3.5 3.5 0 0 0 38 11.5Z"
    return (f'<path fill="{c}" stroke="{c}" stroke-width="2" stroke-linejoin="round" d="{left}"/>'
            f'<g fill="none" stroke="{c}" stroke-linecap="round" stroke-linejoin="round">'
            f'<path stroke-width="3" d="{right}"/>'
            f'<path stroke-width="2.6" d="M31.5 19.5H36.5M31.5 25.5H36.5"/></g>')


# Direction C: a circle whose bottom-left corner stays square (the speech tail),
# holding one solid T: the T-account rule and the T of Tax Buddy.
C_DROP = "M24 4A20 20 0 0 1 24 44H6.5A2.5 2.5 0 0 1 4 41.5V24A20 20 0 0 1 24 4Z"
C_T = ("M14.5 14H33.5A1.5 1.5 0 0 1 35 15.5V18.5A1.5 1.5 0 0 1 33.5 20H27V33.5A1.5 1.5 0 0 1 25.5 35"
       "H22.5A1.5 1.5 0 0 1 21 33.5V20H14.5A1.5 1.5 0 0 1 13 18.5V15.5A1.5 1.5 0 0 1 14.5 14Z")


def sym_c(c, accent):
    return f'<path fill="{c}" fill-rule="evenodd" d="{C_DROP}{C_T}"/>'


# ---- Favicons on a 16 grid, simplified. A and B: forest tile, white glyph.
# C: the symbol itself fills the square.
FAV = {
    "a": (f'<rect width="16" height="16" rx="3.5" fill="{FOREST}"/>'
          '<path fill="#FFF" fill-rule="evenodd" d="M5 3H9.5L12 5.5V10A1 1 0 0 1 11 11H7.5L5 13.5V11A1 1 0 0 1 4 10V4A1 1 0 0 1 5 3Z'
          'M5.5 6H10.5V7H5.5ZM5.5 8H10.5V9H5.5Z"/>'),
    "b": (f'<rect width="16" height="16" rx="3.5" fill="{FOREST}"/>'
          '<path fill="#FFF" d="M4 4.5H6C7 4.5 7.5 5 7.5 6V12C7 11.4 6.5 11 6 11L4 13V11A1 1 0 0 1 3 10V5.5A1 1 0 0 1 4 4.5Z'
          'M12 4.5H10C9 4.5 8.5 5 8.5 6V12C9 11.4 9.5 11 10 11L12 13V11A1 1 0 0 0 13 10V5.5A1 1 0 0 0 12 4.5Z"/>'),
    "c": (f'<path fill="{FOREST}" d="M8 0A8 8 0 0 1 8 16H1A1 1 0 0 1 0 15V8A8 8 0 0 1 8 0Z"/>'
          '<path fill="#FFF" d="M4 4H12V6H9V12H7V6H4Z"/>'),
}


def icon_default(sym):
    return (f'<rect width="48" height="48" rx="11" fill="{FOREST}"/>'
            f'<g transform="translate(6 6) scale(.75)">{sym(PAPER, SAGE)}</g>')


def icon_c(sym):
    return (f'<rect width="48" height="48" rx="11" fill="{FOREST}"/>'
            f'<g transform="translate(4.8 4.8) scale(.8)">{sym(SAGE, SAGE)}</g>')


# key: (folder, symbol, description, wordmark, wordmark width, app icon)
DIRS = {
    "a": ("a-speaking-page", sym_a, "ledger page with a folded corner and a speech tail", word, 223, icon_default),
    "b": ("b-open-spread", sym_b, "two facing speech bubbles forming an open ledger", word, 223, icon_default),
    "c": ("c-t-account", sym_c, "speech bubble holding a T", word_c, 227, icon_c),
}


def svg(vb, title, inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb[0]} {vb[1]}" role="img" '
            f'aria-labelledby="title"><title id="title">{title}</title>{inner}</svg>\n')


def write(folder, name, text):
    path = os.path.join(OUT, folder, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


# (suffix, symbol colour, accent colour, wordmark colours: first word, second word)
# Only direction C uses the second wordmark colour.
FULL = [("", FOREST, SAGE, (INK, FOREST)), ("-reversed", SAGE, SAGE_TEXT, (SAGE_TEXT, SAGE))]
MONO = [("-forest", FOREST, FOREST, (FOREST, FOREST)), ("-black", "#000000", "#000000", ("#000000", "#000000")),
        ("-white", "#FFFFFF", "#FFFFFF", ("#FFFFFF", "#FFFFFF"))]

for key, (folder, sym, desc, wordmark, width, icon) in DIRS.items():
    hw = round(62 + width * 0.85 + 3)
    for suf, c, acc, w in FULL + MONO:
        write(folder, f"symbol{suf}.svg", svg((48, 48), f"Tax Buddy symbol: {desc}", sym(c, acc)))
        write(folder, f"logo-horizontal{suf}.svg", svg((hw, 56), "Tax Buddy",
              f'<g transform="translate(0 4)">{sym(c, acc)}</g>' + wordmark(w, 62, 9, 0.85)))
        write(folder, f"logo-stacked{suf}.svg", svg((200, 104), "Tax Buddy",
              f'<g transform="translate(76 2)">{sym(c, acc)}</g>'
              + wordmark(w, round((200 - width * 0.8) / 2, 1), 58, 0.8)))
    write(folder, "app-icon.svg", svg((48, 48), "Tax Buddy app icon", icon(sym)))
    write(folder, "favicon.svg", svg((16, 16), "Tax Buddy", FAV[key]))

# ---- Direction D, "the chat + people" (F02 BD31): the owner's concept of 2026-12-18, copied exactly at the owner's
# request ("copy this exactly") from their second sheet of that day (263 x 333 px, in the BD31 evidence). Two speech
# bubbles: you in front, with three dots, and your accountant behind, lower and to the right, its tail the other way;
# a gap cut round the front bubble separates them. Shapes, positions and colours are measured from the sheet: the
# numbers are its pixels, in the frame of its horizontal lockup.
D_GREEN, D_SLATE, D_INK = "#166D52", "#3A4F60", "#20343A"            # light: front bubble and "Buddy"; back; "Tax"
D_MINT, D_MINT_BACK, D_LIGHT, D_GREEN_DARK = "#A1F4D0", "#BFF5DF", "#EAF4F0", "#29CE7B"  # dark: front; back; "Tax"; "Buddy"
D_PALE, D_DOT = "#E6FBF3", "#2EAE7A"                                 # the app icon's bubbles and dots on D_GREEN
D_FRONT, D_BACK, D_GAP = (43.5, 23.95, 20, 17.25), (64, 33.75, 19.9, 17.15), 3.2   # ellipses: centre x, y, radii x, y
D_DOTS = ((35.8, 24.05), (43.35, 24.05), (50.9, 24.05), 2.35)
# Each tail leaves its ellipse at a point and rejoins it through three cubic curves (control, control, end).
D_FRONT_TAIL = ((27.24, 34), ((25.9, 36.6, 24.7, 40.6, 25.9, 42.3), (26.6, 43.5, 27.9, 43.9, 29.4, 43.2),
                               (31.8, 42.3, 34.3, 41, 36.6, 40.14)))
D_BACK_TAIL = ((78.16, 45.8), ((79.3, 47.2, 80.8, 49.6, 80.4, 51.6), (79.9, 53.4, 78, 54, 76.4, 53.3),
                              (74.3, 52.4, 72.2, 51.3, 70.3, 50.02)))
D_BOX = (23.5, 6.7, 60.45, 47.1)                                      # the symbol's bounds: x, y, width, height
# Wordmark: Quicksand Bold (assets/fonts, SIL OFL 1.1), its variable font set at weight 700 and converted to outlines
# with fontTools 4.69.1 (not needed to run this script), tracking -35 units, the word space 85 narrower, and Quicksand's
# own T-a kern, then each letter moved by up to 0.8 sheet px, and the d's cut 0.5 px lower, to sit on the sheet's; all but the y, below. Font units (cap height 700), y down, baseline 0, origin at the T.
D_WORD_TAX = (
    'M312 10Q284 10 266 -7.5Q248 -25 248 -51V-631H378V-51Q378 -25 359.5 -7.5Q341 10 312 10ZM91 -575Q65 -575 47.5 -591Q30 -607 30 -633Q30 -659 47.5 -674.5Q65 -690 91 -690H535Q561 -690 578.5 -674Q596 -658 596 -632Q596 -606 578.5 -590.5Q561 -575 535 -575ZM977 -545Q1003 -545 1020 -528Q1037 -511 1037 -484V-61Q1037 -35 1020 -17.5Q1003 0 977 0Q951 0 934 -17.5Q917 -35 917 -61V-110L939 -101Q939 -88 925 -69.5Q911 -51 887 -33Q863 -15 830.5 -2.5Q798 10 760 10Q691 10 635 -25.5Q579 -61 546.5 -123.5Q514 -186 514 -267Q514 -349 546.5 -411.5Q579 -474 634 -509.5Q689 -545 756 -545Q799 -545 835 -532Q871 -519 897.5 -499Q924 -479 938.5 -458.5Q953 -438 953 -424L917 -411V-484Q917 -510 934 -527.5Q951 -545 977 -545ZM775 -100Q819 -100 852 -122Q885 -144 903.5 -182Q922 -220 922 -267Q922 -315 903.5 -353Q885 -391 852 -413Q819 -435 775 -435Q732 -435 699 -413Q666 -391 647.5 -353Q629 -315 629 -267Q629 -220 647.5 -182Q666 -144 699 -122Q732 -100 775 -100ZM1153 -535Q1182 -535 1202 -510L1536 -95Q1549 -79 1549 -59Q1549 -34 1530 -16Q1511 2 1488 2Q1459 2 1439 -24L1105 -439Q1092 -455 1092 -475Q1092 -501 1110.5 -518Q1129 -535 1153 -535ZM1154 1Q1134 1 1114.5 -14.5Q1095 -30 1095 -52Q1095 -72 1110 -90L1263 -277L1323 -177L1202 -24Q1183 1 1154 1ZM1487 -535Q1511 -535 1527.5 -518.5Q1544 -502 1544 -481Q1544 -471 1541 -461Q1538 -451 1530 -442L1379 -258L1316 -345L1439 -508Q1459 -535 1487 -535Z')
D_WORD_BUDDY = (
    'M2084 -697Q2180 -697 2227 -652Q2274 -607 2274 -519Q2274 -472 2251 -436.5Q2228 -401 2183 -381.5Q2138 -362 2072 -362L2076 -407Q2107 -407 2147 -398.5Q2187 -390 2224.5 -368.5Q2262 -347 2286.5 -308.5Q2311 -270 2311 -210Q2311 -144 2289.5 -102Q2268 -60 2233 -37Q2198 -14 2158 -5.5Q2118 3 2081 3H1832Q1806 3 1788.5 -14.5Q1771 -32 1771 -58V-636Q1771 -662 1788.5 -679.5Q1806 -697 1832 -697ZM2066 -579H1888L1901 -595V-414L1889 -423H2069Q2098 -423 2121 -442Q2144 -461 2144 -497Q2144 -540 2122.5 -559.5Q2101 -579 2066 -579ZM2074 -305H1892L1901 -313V-102L1891 -112H2081Q2127 -112 2154 -136.5Q2181 -161 2181 -210Q2181 -255 2163 -275Q2145 -295 2120 -300Q2095 -305 2074 -305ZM2771 -535Q2797 -535 2814 -517.5Q2831 -500 2831 -474V-220Q2831 -114 2772 -52Q2713 10 2602 10Q2491 10 2432.5 -52Q2374 -114 2374 -220V-474Q2374 -500 2391 -517.5Q2408 -535 2434 -535Q2460 -535 2477 -517.5Q2494 -500 2494 -474V-220Q2494 -159 2521 -129.5Q2548 -100 2602 -100Q2657 -100 2684 -129.5Q2711 -159 2711 -220V-474Q2711 -500 2728 -517.5Q2745 -535 2771 -535ZM3358 -724Q3384 -724 3401 -707Q3418 -690 3418 -663V-61Q3418 -35 3401 -17.5Q3384 0 3358 0Q3332 0 3315 -17.5Q3298 -35 3298 -61V-110L3320 -101Q3320 -88 3306 -69.5Q3292 -51 3268 -33Q3244 -15 3211.5 -2.5Q3179 10 3141 10Q3072 10 3016 -25.5Q2960 -61 2927.5 -123.5Q2895 -186 2895 -267Q2895 -349 2927.5 -411.5Q2960 -474 3015 -509.5Q3070 -545 3137 -545Q3180 -545 3216 -532Q3252 -519 3278.5 -499Q3305 -479 3319.5 -458.5Q3334 -438 3334 -424L3298 -411V-663Q3298 -689 3315 -706.5Q3332 -724 3358 -724ZM3156 -100Q3200 -100 3233 -122Q3266 -144 3284.5 -182Q3303 -220 3303 -267Q3303 -315 3284.5 -353Q3266 -391 3233 -413Q3200 -435 3156 -435Q3113 -435 3080 -413Q3047 -391 3028.5 -353Q3010 -315 3010 -267Q3010 -220 3028.5 -182Q3047 -144 3080 -122Q3113 -100 3156 -100ZM3937 -724Q3963 -724 3980 -707Q3997 -690 3997 -663V-61Q3997 -35 3980 -17.5Q3963 0 3937 0Q3911 0 3894 -17.5Q3877 -35 3877 -61V-110L3899 -101Q3899 -88 3885 -69.5Q3871 -51 3847 -33Q3823 -15 3790.5 -2.5Q3758 10 3720 10Q3651 10 3595 -25.5Q3539 -61 3506.5 -123.5Q3474 -186 3474 -267Q3474 -349 3506.5 -411.5Q3539 -474 3594 -509.5Q3649 -545 3716 -545Q3759 -545 3795 -532Q3831 -519 3857.5 -499Q3884 -479 3898.5 -458.5Q3913 -438 3913 -424L3877 -411V-663Q3877 -689 3894 -706.5Q3911 -724 3937 -724ZM3735 -100Q3779 -100 3812 -122Q3845 -144 3863.5 -182Q3882 -220 3882 -267Q3882 -315 3863.5 -353Q3845 -391 3812 -413Q3779 -435 3735 -435Q3692 -435 3659 -413Q3626 -391 3607.5 -353Q3589 -315 3589 -267Q3589 -220 3607.5 -182Q3626 -144 3659 -122Q3692 -100 3735 -100Z')
# The sheet's "y" is not Quicksand's (a u with a tail) but a V whose arms meet at the baseline, the right one hooking left
# below it and ending level: drawn here as strokes of Quicksand Bold's stem weight, measured from the sheet.
D_Y = [("line", 4127, -470, 4340, 0), ("line", 4513, -470, 4340, 0), ("line", 4340, 0, 4340, 33),
       ("arc", 4242, 33, 98, 0, 90), ("line", 4242, 131, 4170, 131)]
D_WORD_BUDDY += outline(D_Y, 130)
D_K, D_WORD_X, D_BASE = 0.0301, 90.58, 40.6                         # sheet px per font unit; the lockup's T origin and baseline
D_WORD_INK = (30, 4583)                                              # the wordmark's ink from the T origin, font units


def nn(v):
    return f"{v:.4f}".rstrip("0").rstrip(".")


def pt(*xy):
    return " ".join(n(v) for v in xy)


def ell(e, deg):
    return e[0] + e[2] * math.cos(math.radians(deg)), e[1] + e[3] * math.sin(math.radians(deg))


def angle(e, p):
    return math.degrees(math.atan2((p[1] - e[1]) / e[3], (p[0] - e[0]) / e[2])) % 360


def arc(e, to, large, sweep):
    return f"A{n(e[2])} {n(e[3])} 0 {int(large)} {sweep} {pt(*to)}"


def circles(dots):
    *centres, r = dots
    return "".join(f"M{pt(x + r, y)}A{n(r)} {n(r)} 0 1 0 {pt(x - r, y)}A{n(r)} {n(r)} 0 1 0 {pt(x + r, y)}Z" for x, y in centres)


def sym_d(front, back, dots="hole"):
    """Back and front bubble paths in the sheet's pixels. dots: "hole" cuts them out, a colour paints them."""
    (fs, fsegs), (bs, bsegs) = D_FRONT_TAIL, D_BACK_TAIL
    curves = lambda segs: "".join(f"C{pt(*c)}" for c in segs)
    f = f"M{pt(*fs)}{curves(fsegs)}{arc(D_FRONT, fs, 1, 0)}Z"
    # The back bubble shows outside the front ellipse grown by the gap: find where the two cross on either side of its tail.
    grown = (D_FRONT[0], D_FRONT[1], D_FRONT[2] + D_GAP, D_FRONT[3] + D_GAP)
    outside = lambda p: ((p[0] - grown[0]) / grown[2]) ** 2 + ((p[1] - grown[1]) / grown[3]) ** 2 > 1

    def cross(a, step):
        while outside(ell(D_BACK, a)):
            a += step
        lo, hi = a - step, a
        for _ in range(50):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if outside(ell(D_BACK, mid)) else (lo, mid)
        return lo

    bend = bsegs[-1][-2:]
    assert outside(bs) and outside(bend), "the back tail must be clear of the front bubble"
    a_out, a_in = angle(D_BACK, bs), angle(D_BACK, bend)
    a1, a2 = cross(a_out, -0.25), cross(a_in, 0.25)
    p1, p2 = ell(D_BACK, a1), ell(D_BACK, a2)
    b = (f"M{pt(*p1)}{arc(D_BACK, bs, (a_out - a1) % 360 > 180, 1)}{curves(bsegs)}"
         f"{arc(D_BACK, p2, (a2 - a_in) % 360 > 180, 1)}{arc(grown, p1, (angle(grown, p2) - angle(grown, p1)) % 360 > 180, 0)}Z")
    if dots == "hole":
        return f'<path fill="{back}" d="{b}"/>', f'<path fill="{front}" fill-rule="evenodd" d="{f}{circles(D_DOTS)}"/>'
    return f'<path fill="{back}" d="{b}"/>', f'<path fill="{front}" d="{f}"/><path fill="{dots}" d="{circles(D_DOTS)}"/>'


def d_symbol(front, back, **kw):
    return "".join(sym_d(front, back, **kw))


def place(inner, box, width, top=None):
    """The symbol at the given width, centred in a box (width, height), or with its top at `top`."""
    s = width / D_BOX[2]
    ty = (box[1] - D_BOX[3] * s) / 2 if top is None else top
    return f'<g transform="matrix({nn(s)} 0 0 {nn(s)} {nn((box[0] - width) / 2 - D_BOX[0] * s)} {nn(ty - D_BOX[1] * s)})">{inner}</g>'


def word_d(colors, x, base):
    return "".join(f'<path transform="matrix({D_K} 0 0 {D_K} {nn(x)} {nn(base)})" fill="{c}" d="{d}"/>'
                   for c, d in zip(colors, (D_WORD_TAX, D_WORD_BUDDY)))


D_LOCKUP = (207, 48)                                                 # the sheet's frame from x 22, y 6


def d_lockup(front, back, w):
    return f'<g transform="translate(-22 -6)">{d_symbol(front, back)}{word_d(w, D_WORD_X, D_BASE)}</g>'


# Stacked, as the sheet's light, dark and one-colour tiles: the symbol 0.53 of the word's width, about one cap height above it.
D_STACK_W = round((D_WORD_INK[1] - D_WORD_INK[0]) * D_K + 4)


def d_stacked(front, back, w):
    word_w = (D_WORD_INK[1] - D_WORD_INK[0]) * D_K
    sym_w = 0.53 * word_w
    base = 1 + D_BOX[3] * sym_w / D_BOX[2] + 19.6 + 700 * D_K
    return (place(d_symbol(front, back), (D_STACK_W, 0), sym_w, top=1)
            + word_d(w, (D_STACK_W - word_w) / 2 - D_WORD_INK[0] * D_K, base)), round(base + 200 * D_K + 1)


D_FOLDER = "d-chat-people"
D_DESC = "two speech bubbles, you and your accountant"
D_VERSIONS = (("", D_GREEN, D_SLATE, (D_INK, D_GREEN)), ("-reversed", D_MINT, D_MINT_BACK, (D_LIGHT, D_GREEN_DARK)),
              ("-ink", D_INK, D_INK, (D_INK, D_INK)), ("-white", "#FFFFFF", "#FFFFFF", ("#FFFFFF", "#FFFFFF")))
for suf, front, back, w in D_VERSIONS:
    write(D_FOLDER, f"symbol{suf}.svg", svg((48, 48), f"Tax Buddy symbol: {D_DESC}", place(d_symbol(front, back), (48, 48), 48)))
    write(D_FOLDER, f"logo-horizontal{suf}.svg", svg(D_LOCKUP, "Tax Buddy", d_lockup(front, back, w)))
    stacked, height = d_stacked(front, back, w)
    write(D_FOLDER, f"logo-stacked{suf}.svg", svg((D_STACK_W, height), "Tax Buddy", stacked))
# App icon: both bubbles pale on the green tile, the dots a lighter green, the symbol 0.615 of the tile's width.
# The square one is for iOS, which rounds its own corners.
D_TILE = place(d_symbol(D_PALE, D_PALE, dots=D_DOT), (48, 48), 29.5)
write(D_FOLDER, "app-icon.svg", svg((48, 48), "Tax Buddy app icon", f'<rect width="48" height="48" rx="7.5" fill="{D_GREEN}"/>' + D_TILE))
write(D_FOLDER, "app-icon-square.svg", svg((48, 48), "Tax Buddy app icon", f'<rect width="48" height="48" fill="{D_GREEN}"/>' + D_TILE))
# Favicon: the symbol as on the sheet's browser tab, with its dots. On a dark tab strip it takes the dark version's mint.
D_FAV_B, D_FAV_F = sym_d(D_GREEN, D_SLATE)
D_FAVICON = svg((16, 16), "Tax Buddy",
                f'<style>@media (prefers-color-scheme: dark) {{ .f {{ fill: {D_MINT} }} .b {{ fill: {D_MINT_BACK} }} }}</style>'
                + place(D_FAV_B.replace("<path ", '<path class="b" ', 1) + D_FAV_F.replace("<path ", '<path class="f" ', 1), (16, 16), 16))
write(D_FOLDER, "favicon.svg", D_FAVICON)

# ---- Adopted identity: direction D since 2026-12-18 (F02 BD31; C before), in the sheet's colours, in the files the
# prototype and the site load. The lockup is 207 x 48, shown at 161 x 37 CSS px. The iOS icon is a PNG: copy
# d-chat-people/apple-touch-icon.png beside these.
if len(sys.argv) > 2:
    def adopted(name, text):
        os.makedirs(sys.argv[2], exist_ok=True)
        with open(os.path.join(sys.argv[2], name), "w", encoding="utf-8", newline="\n") as f:
            f.write(text)

    for name, (suf, front, back, w) in (("light", D_VERSIONS[0]), ("dark", D_VERSIONS[1])):
        adopted(f"taxbuddy-logo-{name}.svg", svg(D_LOCKUP, "Tax Buddy", d_lockup(front, back, w)))
    adopted("taxbuddy-icon.svg", svg((48, 48), f"Tax Buddy symbol: {D_DESC}", place(d_symbol(D_GREEN, D_SLATE), (48, 48), 48)))
    adopted("taxbuddy-icon-dark.svg", svg((48, 48), f"Tax Buddy symbol: {D_DESC}", place(d_symbol(D_MINT, D_MINT_BACK), (48, 48), 48)))
    adopted("favicon.svg", D_FAVICON)
print("ok")
