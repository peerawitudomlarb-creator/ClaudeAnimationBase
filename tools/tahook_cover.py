#!/usr/bin/env python3
"""Ta-Hook: the vertical cover (1080x1920). A frame from the film + the title in Mali / Itim (Thai, shaped with raqm).
    python3 tools/tahook_cover.py out/tahook/frames/f01344.jpg out/tahook/cover.png"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
F = os.path.expanduser('~/.fonts')
img = Image.open(src).convert('RGBA'); W, H = img.size
def layer(cx, y, txt, font, fill, stroke, sw, glow=None):
    L = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    w = d.textlength(txt, font=font, language='th'); xy = (cx - w / 2, y)
    if glow:
        ImageDraw.Draw(L).text(xy, txt, font=font, fill=glow, stroke_width=sw * 4, stroke_fill=glow, language='th')
        L = L.filter(ImageFilter.GaussianBlur(30)); d = ImageDraw.Draw(L)
    d.text(xy, txt, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke, language='th')
    return L
# a night-blue wash over the top third so the title reads, fading into the warm room
veil = Image.new('RGBA', img.size, (0, 0, 0, 0)); g = ImageDraw.Draw(veil)
for y in range(0, 900):
    a = int(200 * (1 - y / 900) ** 1.4); g.line([(0, y), (W, y)], fill=(24, 32, 70, a))
out = Image.alpha_composite(img, veil)
# a few stars in the wash
st = ImageDraw.Draw(out)
for x, y, r in [(110, 90, 5), (960, 140, 6), (820, 60, 4), (200, 330, 4), (990, 420, 4), (70, 520, 3), (560, 40, 4)]:
    st.ellipse([x - r, y - r, x + r, y + r], fill=(255, 236, 180, 230))
navy = (34, 40, 86)
out = Image.alpha_composite(out, layer(W / 2, 120, 'ตาฮูก', ImageFont.truetype(f'{F}/Mali-700.ttf', 250), (255, 205, 112), navy, 10, glow=(255, 190, 100, 170)))
out = Image.alpha_composite(out, layer(W / 2, 560, 'กับ ตะกร้าของกลางคืน', ImageFont.truetype(f'{F}/Mali-700.ttf', 86), (248, 242, 230), navy, 6))
out = Image.alpha_composite(out, layer(W / 2, 1760, 'นิทานก่อนนอน · 3 นาที', ImageFont.truetype(f'{F}/Itim-400.ttf', 58), (255, 244, 225), (90, 52, 34), 4))
out.convert('RGB').save(dst)
out.convert('RGB').save(dst.replace('.png', '.jpg'), quality=93)
print(dst)
