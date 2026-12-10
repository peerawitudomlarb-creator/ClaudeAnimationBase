# storyboard.py: contact sheet of storyboard stills with Thai captions.
#   python3 tools/storyboard_moon.py out/moon/board out/moon/storyboard.jpg
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
P = [
 (3, "1  ทะเลครามยามกลางวัน (ชื่อเรื่อง)"), (13, "2  “ฮ่าๆ! วันนี้ลมดีจัง!”"), (20, "3  เสียงดังลั่นทั้งชายฝั่ง"),
 (30, "4  พลบค่ำ ครามเงียบลง"), (37, "5  นวล ลอยอยู่ลำพัง"), (45, "6  ส่องแสงให้ทุกสิ่ง แต่เหงา"),
 (51, "7  “เธอสวยจัง...”"), (58, "8  ยกคลื่นสูงขึ้น สูงขึ้น"), (65, "9  คนบนฝั่งเรียกว่าน้ำขึ้น"),
 (72, "10 ดวงดาวหัวเราะคิกคัก"), (79, "11 ครามไม่ยอมแพ้"), (87, "12 เงาแตกเป็นพันชิ้น"),
 (94, "13 นวลถอนหายใจ"), (106, "14 ลมพาคำพูดมา ครามเข้าใจ"), (121, "15 ครามหยุดนิ่ง ทะเลเป็นกระจก"),
 (132, "16 นวลเห็นตัวเองครบดวง"), (137, "17 “นี่ฉันหรือ...”"), (144, "18 “ฉันแค่เพิ่งเรียนรู้ที่จะนิ่ง”"),
 (151, "19 สะพานจันทร์ เรือประมง"), (161, "20 คืนวันเพ็ญ"), (167, "21 น้ำขึ้นน้ำลง นวลแอบดึง"),
 (176, "22 ข้อคิดตอนจบ"),
]
cols, pw = 8, 300; ph = pw * 16 // 9; cap = 64; pad = 24; top = 128
rows = (len(P) + cols - 1) // cols
im = Image.new("RGB", (pad + cols * (pw + pad), top + rows * (ph + cap + pad)), "#FBF8F1")
d = ImageDraw.Draw(im)
f = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 21); ft = ImageFont.truetype("/root/.fonts/Mali-700.ttf", 46); fs = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 22)
d.text((pad, 22), "Storyboard: ทะเลที่หลงรักพระจันทร์", font=ft, fill="#3A2C2A")
d.text((pad + 4, 78), "แนวตั้ง 9:16 · 3 นาที · ภาพนิ่งหลักของแต่ละช็อต (ยังไม่ขยับ)", font=fs, fill="#6A5A50")
for i, (t, c) in enumerate(P):
    x, y = pad + (i % cols) * (pw + pad), top + (i // cols) * (ph + cap + pad)
    im.paste(Image.open(f"{src}/t{t}_00.png").convert("RGB").resize((pw, ph), Image.LANCZOS), (x, y))
    d.rectangle([x, y, x + pw - 1, y + ph - 1], outline="#3A2C2A")
    d.text((x + 2, y + ph + 8), c, font=f, fill="#3A2C2A")
    d.text((x + 2, y + ph + 36), f"{t // 60}:{t % 60:02d}", font=fs, fill="#8A7A70")
im.save(dst, quality=90)
print(im.size)
