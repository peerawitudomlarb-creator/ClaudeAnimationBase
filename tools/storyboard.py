# storyboard.py: contact sheet of storyboard stills with Thai captions.
#   python3 tools/storyboard.py out/somo/board out/somo/storyboard.jpg
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
P = [
 (3, "1  หมู่บ้านริมทะเลยามเย็น (ชื่อเรื่อง)"), (10, "2  บ้านไม้ใต้ถุนสูง แมวสองตัว"), (18, "3  ส้มโอ กินปลาทู หัวเราะ"),
 (27, "4  ถ่าน นั่งดูดาวบนหลังคา"), (36, "5  เด็กๆ วิ่งหนีถ่าน"), (50, "6  “ชินแล้ว” / แบ่งปลาครึ่งตัว"),
 (60, "7  คืนหนึ่ง นอนดูฟ้าบนหลังคา"), (66, "8  ดาวร่วงตกลงป่า"), (72, "9  “ไปดูกัน!” ส้มโอกระโดดลง"),
 (80, "10 ป่ามืด ส้มโอชนต้นไม้"), (90, "11 “เกาะหางฉันไว้”"), (100, "12 ดาวน้อยร้องไห้ในพุ่มไม้"),
 (112, "13 “ประภาคาร!”"), (120, "14 ส้มโอกอดดาวให้อุ่น"), (128, "15 ยอดประภาคาร ดันถ่านขึ้น"),
 (136, "16 ถ่านคาบดาว กระโดดสุดแรง"), (144, "17 ดาวกลับฟ้า ก่อนรุ่งสาง"), (152, "18 เช้า ชาวประมงเจอแมวหลับ"),
 (158, "19 ดาวสว่างนำเรือกลับบ้าน"), (166, "20 เด็กๆ ไม่กลัวถ่านแล้ว"), (175, "21 ข้อคิดตอนจบ"),
]
cols, pw = 7, 300; ph = pw * 16 // 9; cap = 64; pad = 24; top = 128
rows = (len(P) + cols - 1) // cols
im = Image.new("RGB", (pad + cols * (pw + pad), top + rows * (ph + cap + pad)), "#FBF8F1")
d = ImageDraw.Draw(im)
f = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 21); ft = ImageFont.truetype("/root/.fonts/Mali-700.ttf", 46); fs = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 22)
d.text((pad, 22), "Storyboard: ส้มโอกับถ่าน และดวงดาวที่หล่นจากฟ้า", font=ft, fill="#3A2C2A")
d.text((pad + 4, 78), "แนวตั้ง 9:16 · 3 นาที · ภาพนิ่งหลักของแต่ละช็อต (ยังไม่ขยับ)", font=fs, fill="#6A5A50")
for i, (t, c) in enumerate(P):
    x, y = pad + (i % cols) * (pw + pad), top + (i // cols) * (ph + cap + pad)
    im.paste(Image.open(f"{src}/t{t}_00.png").convert("RGB").resize((pw, ph), Image.LANCZOS), (x, y))
    d.rectangle([x, y, x + pw - 1, y + ph - 1], outline="#3A2C2A")
    d.text((x + 2, y + ph + 8), c, font=f, fill="#3A2C2A")
    d.text((x + 2, y + ph + 36), f"{t // 60}:{t % 60:02d}", font=fs, fill="#8A7A70")
im.save(dst, quality=90)
print(im.size)
