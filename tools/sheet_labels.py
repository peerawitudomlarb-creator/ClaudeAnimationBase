# Adds Thai labels and colour swatches to the Ta-Hook model sheet (the canvas can't set Thai text in the pen font).
#   python3 tools/sheet_labels.py out/tahook/sheet/t0_50.png out/tahook/model_sheet.png
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
F = os.path.expanduser('~/.fonts/')
font = lambda n, s: ImageFont.truetype(F + n, s)
im = Image.open(src).convert('RGB'); d = ImageDraw.Draw(im)
INK = (43, 34, 51); SOFT = (110, 96, 110)
def lab(x, y, t, size=30, f='Itim-400.ttf', col=SOFT):
  fo = font(f, size); w = d.textlength(t, font=fo); d.text((x - w / 2, y), t, font=fo, fill=col)
lab(540, 34, 'ตาฮูก กับ ตะกร้าของกลางคืน', 58, 'Mali-700.ttf', INK)
lab(540, 104, 'Model sheet · ตัวละครตุ๊กตาถักไหมพรม', 32)
sw = [('#8C7B6B', 'ขนตาฮูก'), ('#E8DCC6', 'หน้า'), ('#EFE3CC', 'อก'), ('#D9A441', 'จะงอยปาก'), ('#C9773F', 'ขนเจ้าจิ๋ว'), ('#F2DEC0', 'ท้อง'), ('#E9A07A', 'ในหู')]
for i, (c, n) in enumerate(sw):
  x = 95 + i * 135; d.rounded_rectangle((x - 26, 158, x + 26, 196), 8, fill=c, outline=INK, width=2); lab(x, 200, n, 22)
for x, y, t in [(310, 715, 'ตาฮูก · นกฮูกชรา แว่นกลม คิ้วขาว'), (700, 485, 'ผายปีกเชิญ'), (930, 485, 'ประคองตะกร้า'), (815, 805, 'ชี้ / อธิบาย'),
                (330, 1495, 'เจ้าจิ๋ว · กระรอกน้อย หางฟู'), (840, 1282, 'หนาว กังวล หูลู่ หางลีบ'), (840, 1492, 'กอดถ้วยนมอุ่น'), (840, 1702, 'หลับ เอาหางห่มตัว')]:
  lab(x, y, t, 28)
for i, t in enumerate(['ใจดี', 'ยิ้ม', 'กำลังพูด', 'ประหลาดใจ', 'กะพริบช้า']): lab(120 + i * 210, 1068, t, 26)
for i, t in enumerate(['กังวล', 'เศร้า ตาแดง', 'สงสัย', 'อุ่นใจ', 'ง่วง']): lab(135 + i * 205, 1858, t, 24)
im.save(dst)
