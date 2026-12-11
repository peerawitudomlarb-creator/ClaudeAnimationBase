# storyboard.py: contact sheet of storyboard stills with Thai captions.
#   python3 tools/storyboard_ll.py out/ll/board out/ll/storyboard.jpg
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
P = [
 (4, "1  คืนฝนตก บ้านริมถนน (ชื่อเรื่อง)"), (12, "2  ปันปันขดใต้ผ้าห่ม"), (19, "3  เงาประหลาดบนกำแพง"),
 (31, "4  แม่กระซิบเตือนสองข้อ"), (42, "5  “ฮึๆ นิทานหลอกเด็ก”"), (48, "6  แอบลืมตา รอเที่ยงคืน"),
 (53, "7  ติ๊ง... ต่อง..."), (60, "8  เย็นเยือก หัวใจเต้น"), (70, "9  แกรก... แกรก..."),
 (77, "10 ตู้แง้ม ตาเหลืองในความมืด"), (84, "11 เงาผอมสูงยืดตัวออกมา"), (93, "12 ฟุดฟิด... เดินมาที่เตียง"),
 (100, "13 ก้มลงมาชิดผ้าห่ม"), (106, "14 “ได้กลิ่นเด็กยังไม่หลับ...”"), (112, "15 หลับตาปี๋ ไม่กล้าขยับ"),
 (120, "16 เดินวนรอบเตียง แล้วกลับ"), (128, "17 นิ้วเท้าโผล่ออกมา!"), (138, "18 ตาเหลืองหันกลับมา"),
 (147, "19 “เจอตัวแล้ว!”"), (155, "20 หันมาหาคนดู"), (160, "21 แฮ่!"),
 (170, "22 เดินไปหาเด็กบ้านอื่น (เพลงจบ)"),
]
cols, pw = 8, 300; ph = pw * 16 // 9; cap = 64; pad = 24; top = 128
rows = (len(P) + cols - 1) // cols
im = Image.new("RGB", (pad + cols * (pw + pad), top + rows * (ph + cap + pad)), "#FBF8F1")
d = ImageDraw.Draw(im)
f = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 21); ft = ImageFont.truetype("/root/.fonts/Mali-700.ttf", 46); fs = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 22)
d.text((pad, 22), "Storyboard: เจ้าขายาว", font=ft, fill="#3A2C2A")
d.text((pad + 4, 78), "แนวตั้ง 9:16 · 3 นาที · ภาพนิ่งหลักของแต่ละช็อต (ยังไม่ขยับ)", font=fs, fill="#6A5A50")
for i, (t, c) in enumerate(P):
    x, y = pad + (i % cols) * (pw + pad), top + (i // cols) * (ph + cap + pad)
    im.paste(Image.open(f"{src}/t{t}_00.png").convert("RGB").resize((pw, ph), Image.LANCZOS), (x, y))
    d.rectangle([x, y, x + pw - 1, y + ph - 1], outline="#3A2C2A")
    d.text((x + 2, y + ph + 8), c, font=f, fill="#3A2C2A")
    d.text((x + 2, y + ph + 36), f"{t // 60}:{t % 60:02d}", font=fs, fill="#8A7A70")
im.save(dst, quality=90)
print(im.size)
