# ใส่เสียงพากย์ "พราว" (ทำครั้งเดียวจบ)

บทพูดทั้งหมด 36 ประโยคอยู่ที่ `src/scenes/prao_dialogue.js` แต่ละประโยคมีผู้พูด (`who`), วินาทีที่เริ่มในหนัง (`at`) และเวลาสูงสุดที่ยาวได้ (`max`)

## 1. สมัครบริการสร้างเสียง (เลือกอย่างใดอย่างหนึ่ง)
- **ElevenLabs** (แนะนำ เสียงไทยเป็นธรรมชาติที่สุด): elevenlabs.io → Profile → API Keys → สร้างคีย์
  - ไปที่ Voices → Voice Library กรองภาษา Thai เลือกเสียง 5 แบบ ได้แก่ ผู้เล่าเรื่อง, พราว (เด็ก ใส ขี้อาย), หอยทาก (เด็กเล็ก เสียงสั่น), หัวหน้าฝูง (ร่าเริง), เพื่อนหิ่งห้อย
  - กด "Add to my voices" แล้วคัดลอก Voice ID ของแต่ละเสียง
- **Google Cloud Text-to-Speech**: เปิด API "Cloud Text-to-Speech" ใน Google Cloud Console → Credentials → สร้าง API key (มีเสียง th-TH ให้ใช้ได้เลย ไม่ต้องเลือก ID)

## 2. ใส่ Voice ID (เฉพาะ ElevenLabs)
รัน `node tools/voices.mjs` หนึ่งครั้ง ระบบจะสร้างไฟล์ `tools/voices.config.json` ให้
จากนั้นแก้ `PUT_..._VOICE_ID` ในส่วน `elevenlabs.voices` ให้เป็น Voice ID ที่คัดลอกมา

## 3. สร้างเสียงทุกประโยคในครั้งเดียว
```bash
ELEVENLABS_API_KEY=คีย์ของคุณ node tools/voices.mjs
```
หรือถ้าใช้ Google:
```bash
GOOGLE_TTS_API_KEY=คีย์ของคุณ node tools/voices.mjs --engine=google
```
ไฟล์เสียงจะไปอยู่ที่ `out/audio/voices/01.mp3` ถึง `36.mp3` ถ้าอยากทำบางประโยคใหม่ใช้ `--only=10,11 --force`

## 4. วางเสียงลงหนัง และผสมกับเพลง
```bash
node tools/mix.mjs
```
- แต่ละประโยคจะถูกวางตรงวินาที `at` ของช็อตนั้น และเพลงจะเบาลงเองตอนมีคนพูด
- ถ้าประโยคไหนยาวเกินช่อง ระบบจะเร่งความเร็วให้ไม่เกิน 15% ถ้ายังเกินจะแจ้งเตือน `!` ให้ตัดประโยคให้สั้นลง หรือขยับ `at`
- ได้ `out/audio/mix.wav` (ยาว 180 วินาทีพอดี) และ `src/scenes/prao_talk.js` (ช่วงเวลาที่ปากตัวละครขยับ)

## 5. ทำ MP4
```bash
node tools/finish.mjs
```
ได้ `out/prao.mp4` ยาว 180 วินาที มีชื่อเรื่อง ซับไทย เพลง และเสียงพากย์

ถ้าอยากให้ปากตัวละครขยับตรงกับความยาวเสียงจริง ให้เรนเดอร์ภาพใหม่หลังรันข้อ 4
```bash
rm -rf out/frames
```
```bash
node render.mjs --soft-gl --pd=0.5 --frames --fps=8 --workers=2
```
แล้วรันข้อ 5 อีกครั้ง

## ไฟล์อื่นๆ
- เพลงประกอบ (แต่งใหม่ สังเคราะห์เองทั้งเพลง ไม่ติดลิขสิทธิ์): `python3 tools/music.py` → `out/audio/music.wav`
- ปก: `python3 tools/cover.py out/stills/t135_60.png out/cover.png`
