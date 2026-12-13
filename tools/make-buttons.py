#!/usr/bin/env python3
"""Draws the extra image buttons (same glossy style as the supplied sheet).
Needs Pillow and a Fredoka .ttf (convert assets/fonts/*.woff2 with fontTools).
Usage: python3 tools/make-buttons.py path/to/fredoka-bold.ttf"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = 4
FONT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/w/fredoka700.ttf'

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def make(name, text, top, bot, edge, icon, w=300, h=97):
    W, H = w * S, h * S
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    def pill(inset, fill_fn):
        m = Image.new('L', (W, H), 0)
        ImageDraw.Draw(m).rounded_rectangle((inset, inset, W - inset, H - inset - 4 * S), radius=int(H * .36), fill=255)
        g = Image.new('RGBA', (W, H))
        px = ImageDraw.Draw(g)
        for y in range(H): px.line((0, y, W, y), fill=fill_fn(y / H) + (255,))
        im.paste(g, (0, 0), m)
    pill(2 * S, lambda t: edge)                                   # dark outline
    pill(5 * S, lambda t: (255, 255, 255))                        # white rim
    pill(9 * S, lambda t: lerp(top, bot, min(1, t * 1.15)))        # body
    d = ImageDraw.Draw(im)
    gl = Image.new('RGBA', (W, H), (0, 0, 0, 0))                    # gloss, kept inside the body
    ImageDraw.Draw(gl).rounded_rectangle((26 * S, 14 * S, W - 26 * S, 30 * S), radius=8 * S, fill=(255, 255, 255, 60))
    bm = Image.new('L', (W, H), 0)
    ImageDraw.Draw(bm).rounded_rectangle((9 * S, 9 * S, W - 9 * S, H - 9 * S - 4 * S), radius=int(H * .3), fill=255)
    im.alpha_composite(Image.composite(gl, Image.new('RGBA', (W, H), (0, 0, 0, 0)), bm))
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(FONT, int(h * .38 * S))
    ib = icon(d, h * S, S)                                          # draws icon, returns its right edge
    tw = d.textlength(text, font=font)
    x = max(ib + 12 * S, (W + ib - tw) / 2 if ib else (W - tw) / 2)
    y = (H - 4 * S) / 2
    d.text((x, y), text, font=font, fill='white', anchor='lm', stroke_width=int(3.2 * S), stroke_fill=edge)
    d.text((x, y), text, font=font, fill='white', anchor='lm')
    out = im.resize((w, h), Image.LANCZOS)
    out.save(f'assets/images/btn-{name}.webp', 'WEBP', quality=92, method=6)

def outline(d, shape, edge, S):
    pass

def icon_continue(d, H, S):
    cy = (H - 4 * S) / 2
    for dx in (0, 26 * S):
        pts = [(34 * S + dx, cy - 17 * S), (34 * S + dx, cy + 17 * S), (58 * S + dx, cy)]
        d.polygon(pts, fill='white', outline=(30, 90, 90), width=int(2.5 * S))
    return 92 * S

def icon_profile(d, H, S):
    cy = (H - 4 * S) / 2
    d.ellipse((38 * S, cy - 22 * S, 62 * S, cy + 2 * S), fill='white', outline=(110, 30, 90), width=int(2.5 * S))
    d.pieslice((28 * S, cy + 2 * S, 72 * S, cy + 46 * S), 180, 360, fill='white', outline=(110, 30, 90), width=int(2.5 * S))
    return 78 * S

def icon_hint(d, H, S):
    cy = (H - 4 * S) / 2
    d.ellipse((34 * S, cy - 24 * S, 62 * S, cy + 6 * S), fill='white', outline=(150, 90, 0), width=int(2.5 * S))
    d.rounded_rectangle((40 * S, cy + 6 * S, 56 * S, cy + 16 * S), radius=3 * S, fill='white', outline=(150, 90, 0), width=int(2 * S))
    return 72 * S

def icon_check(d, H, S):
    cy = (H - 4 * S) / 2
    d.line([(34 * S, cy), (46 * S, cy + 12 * S), (68 * S, cy - 14 * S)], fill='white', width=int(9 * S), joint='curve')
    return 78 * S

make('continue', 'CONTINUE', (70, 210, 220), (18, 140, 170), (12, 70, 100), icon_continue, w=340)
make('profile', 'PROFILE', (255, 130, 190), (205, 55, 140), (110, 25, 80), icon_profile, w=290)
make('hint', 'HINT', (255, 220, 90), (240, 160, 20), (140, 80, 0), icon_hint, w=220, h=90)
make('submit', 'SUBMIT', (110, 215, 90), (40, 150, 50), (20, 90, 30), icon_check, w=270, h=90)
