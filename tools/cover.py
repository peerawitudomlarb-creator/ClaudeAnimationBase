#!/usr/bin/env python3
"""Prao: the cover. A full-res still from the film + the title, set in Mali / Itim (Thai, shaped with raqm).
    python3 tools/cover.py out/stills/t135_60.png out/cover.png"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
F = os.path.expanduser('~/.fonts')
img = Image.open(src).convert('RGB')
W, H = img.size
def text_layer(xy, txt, font, fill, stroke, sw, glow=None):
    L = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.text(xy, txt, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke, language='th')
    if glow:
        G = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(G).text(xy, txt, font=font, fill=glow, stroke_width=sw * 3, stroke_fill=glow, language='th')
        G = G.filter(ImageFilter.GaussianBlur(28)); base = Image.alpha_composite(G, L); return base
    return L
# soften the top-left sky a touch so the title sits in a quiet pool
veil = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(veil).ellipse([-300, -260, 1000, 560], fill=(30, 38, 90, 95))
veil = veil.filter(ImageFilter.GaussianBlur(90))
out = Image.alpha_composite(img.convert('RGBA'), veil)
title = ImageFont.truetype(f'{F}/Mali-700.ttf', 250); sub = ImageFont.truetype(f'{F}/Itim-400.ttf', 62); tag = ImageFont.truetype(f'{F}/Itim-400.ttf', 44)
out = Image.alpha_composite(out, text_layer((110, 40), 'พราว', title, (255, 214, 110), (38, 40, 96), 9, glow=(255, 205, 110, 150)))
out = Image.alpha_composite(out, text_layer((124, 345), 'แสงเล็กๆ ของหิ่งห้อยน้อย', sub, (246, 241, 230), (38, 40, 96), 5))
out = Image.alpha_composite(out, text_layer((128, 455), 'นิทานภาพเคลื่อนไหว · 3 นาที', tag, (214, 222, 245), (38, 40, 96), 3))
out.convert('RGB').save(dst, quality=95)
out.convert('RGB').resize((1280, 720), Image.LANCZOS).save(dst.replace('.png', '_thumb.jpg').replace('.jpg', '.jpg'), quality=92)
print(dst)
