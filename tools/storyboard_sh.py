# storyboard.py: contact sheet of storyboard stills with Thai captions.
#   python3 tools/storyboard_sh.py out/sh/board out/sh/storyboard.jpg
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
P = [
 (4, "1  ไฟดับ นิลตื่นจากมุมห้อง"), (12.5, "2  นิลห่มความมืดให้เด็ก"), (19.7, "3  แสงวาบที่หน้าต่าง"),
 (27.2, "4  “ฮ่าๆๆ! ฉันยิ่งสว่าง!”"), (34.1, "5  ดูดประกายสีรุ้ง"), (39.9, "6  “แสบตาจัง...”"),
 (44.1, "7  “หยุดนะ!”"), (49.7, "8  ชนผ้าคลุม ตูม!"), (56.3, "9  “แกเป็นแค่เงา!”"),
 (61.8, "10  ยิงลำแสง นิลหลบ"), (69.3, "11  แตกเป็นลูกไฟนับร้อย"), (74.8, "12  “ฉันจะอยู่ตรงนั้น”"),
 (80.4, "13  เงายืดตามทุกมุม"), (89.4, "14  รวมตัวกลับ โกรธจัด"), (95.9, "15  ห้องขาวโพลน"),
 (104.3, "16  เงานิลใหญ่เต็มกำแพง"), (111.9, "17  “ที่ไหนมีแสง มีเงา”"), (118.7, "18  โอบแสงไว้ ประกายกลับบ้าน"),
 (127.0, "19  “ปล่อยฉันนะ...”"), (133.8, "20  “ส่องแสงให้เด็กๆ”"), (141.8, "21  กลายเป็นไฟข้างเตียง"),
 (148.8, "22  “ราตรีสวัสดิ์นะ”"), (154.7, "23  แสงกับเงาเฝ้าด้วยกัน"), (166.3, "24  เพลงจบ: เมืองยามค่ำ"),
]
cols, pw = 8, 300; ph = pw * 16 // 9; cap = 64; pad = 24; top = 128
rows = (len(P) + cols - 1) // cols
im = Image.new("RGB", (pad + cols * (pw + pad), top + rows * (ph + cap + pad)), "#FBF8F1")
d = ImageDraw.Draw(im)
f = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 21); ft = ImageFont.truetype("/root/.fonts/Mali-700.ttf", 46); fs = ImageFont.truetype("/root/.fonts/Itim-400.ttf", 22)
d.text((pad, 22), "Storyboard: เงาใจดี", font=ft, fill="#3A2C2A")
d.text((pad + 4, 78), "แนวตั้ง 9:16 · 3 นาที · ภาพนิ่งหลักของแต่ละช็อต (ยังไม่ขยับ)", font=fs, fill="#6A5A50")
for i, (t, c) in enumerate(P):
    x, y = pad + (i % cols) * (pw + pad), top + (i // cols) * (ph + cap + pad)
    im.paste(Image.open(f"{src}/t{int(t)}_{round((t%1)*100):02d}.png").convert("RGB").resize((pw, ph), Image.LANCZOS), (x, y))
    d.rectangle([x, y, x + pw - 1, y + ph - 1], outline="#3A2C2A")
    d.text((x + 2, y + ph + 8), c, font=f, fill="#3A2C2A")
    d.text((x + 2, y + ph + 36), f"{int(t) // 60}:{int(t) % 60:02d}", font=fs, fill="#8A7A70")
im.save(dst, quality=90)
print(im.size)
