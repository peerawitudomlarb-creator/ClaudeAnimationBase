# storyboard.py: contact sheet of storyboard stills with Thai captions.
#   python3 tools/storyboard_sun.py out/sun/board out/sun/storyboard.jpg
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
P = [
 (4, "1  อวกาศกว้าง ตะวันตื่น (ชื่อเรื่อง)"), (11.5, "2  โลกน้อยลอยหมุนใกล้ๆ"), (18.2, "3  ทะเล ป่า สัตว์ตัวน้อย"),
 (25.6, "4  “ขอบคุณนะ!”"), (31.6, "5  “ฮ่าๆ ด้วยความยินดีจ้ะ”"), (37, "6  หมุนตัว ครึ่งหนึ่งมืดลง"),
 (42.7, "7  “ทำไมทิ้งฉันไว้ในความมืด”"), (50, "8  ดาวหางพุ่งวืดผ่านมา"), (55.9, "9  “ถ้ารักจริงทำไมไม่เข้ามาใกล้”"),
 (66, "10 พุ่งเข้าหาตะวัน หางละลาย"), (73.4, "11 “ร้อนๆๆ! ไปดีกว่า!”"), (78.8, "12 “ทำไมเธออยู่ไกลจัง”"),
 (86.3, "13 ตะวันนิ่งไปครู่หนึ่ง"), (95, "14 ใกล้ไปเดือด ไกลไปเป็นน้ำแข็ง"), (102.5, "15 “ตรงที่พอดีที่สุด”"),
 (109.2, "16 “แล้วตอนกลางคืนล่ะ”"), (114.9, "17 “ฉันไม่เคยไปไหนเลย”"), (125.3, "18 ฝั่งหนึ่งหลับ อีกฝั่งวิ่งเล่น"),
 (134.5, "19 พระจันทร์สะท้อนแสงมาส่องทาง"), (142, "20 “เธออยู่ตรงนี้มาตลอด”"), (147.3, "21 “ตลอดไปเลยจ้ะ”"),
 (151, "22 เต้นรำรอบตะวัน หนึ่งรอบ = หนึ่งปี"), (160.5, "23 “ระยะที่พอดี”"), (169, "24 ครอบครัวบนฟ้า (เพลงจบ)"),
]
cols, pw = 8, 300; ph = pw * 16 // 9; cap = 64; pad = 24; top = 128
rows = (len(P) + cols - 1) // cols
im = Image.new("RGB", (pad + cols * (pw + pad), top + rows * (ph + cap + pad)), "#FBF8F1")
d = ImageDraw.Draw(im)
f = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 21); ft = ImageFont.truetype("/root/.fonts/Mali-700.ttf", 46); fs = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 22)
d.text((pad, 22), "Storyboard: ตะวันกับโลกน้อย", font=ft, fill="#3A2C2A")
d.text((pad + 4, 78), "แนวตั้ง 9:16 · 3 นาที · ภาพนิ่งหลักของแต่ละช็อต (ยังไม่ขยับ)", font=fs, fill="#6A5A50")
for i, (t, c) in enumerate(P):
    x, y = pad + (i % cols) * (pw + pad), top + (i // cols) * (ph + cap + pad)
    im.paste(Image.open(f"{src}/t{int(t)}_{round((t%1)*100):02d}.png").convert("RGB").resize((pw, ph), Image.LANCZOS), (x, y))
    d.rectangle([x, y, x + pw - 1, y + ph - 1], outline="#3A2C2A")
    d.text((x + 2, y + ph + 8), c, font=f, fill="#3A2C2A")
    d.text((x + 2, y + ph + 36), f"{int(t) // 60}:{int(t) % 60:02d}", font=fs, fill="#8A7A70")
im.save(dst, quality=90)
print(im.size)
