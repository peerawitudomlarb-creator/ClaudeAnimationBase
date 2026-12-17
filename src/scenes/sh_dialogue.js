// sh_dialogue.js: every spoken line of "เงาใจดี" (180 s). who = narrator | nil | glare | namwan.
// TALK is set every frame from TALK_SPANS (sh_talk.js, written by the mixer) or, until there are clips, TALK_DEFAULT.
const DIALOGUE = [
  { id: '01', at: 1.00, max: 7.72, who: 'narrator', text: 'ทุกคืนเมื่อไฟในบ้านดับลง จะมีเงามืดตนหนึ่งชื่อ "นิล" คอยเฝ้ายามอยู่ตามมุมห้องของเด็กๆ' },
  { id: '02', at: 9.77, max: 6.49, who: 'narrator', text: 'นิลตัวดำสนิท ตาเป็นประกายเหมือนดาว คอยห่มความมืดให้เด็กๆ หลับสบาย' },
  { id: '03', at: 17.61, max: 6.25, who: 'narrator', text: 'แต่คืนนั้น มีแสงวาบหนึ่งลอดเข้ามาทางหน้าต่าง... มันคือ "แสงจ้า"' },
  { id: '04', at: 24.91, max: 6.78, who: 'glare', text: 'ฮ่าๆๆ! ความสดใสของเด็กๆ คืออาหารของฉัน ยิ่งกินมาก ฉันก็ยิ่งสว่าง!' },
  { id: '05', at: 32.74, max: 5.06, who: 'narrator', text: 'แสงจ้าพุ่งเข้าหาน้ำหวาน แล้วดูดประกายสีรุ้งออกจากตัวเธอ' },
  { id: '06', at: 38.84, max: 3.91, who: 'namwan', text: 'อือ... แสบตาจัง... ทำไมหนูเหนื่อยจัง...' },
  { id: '07', at: 43.91, max: 2.46, who: 'nil', text: 'หยุดนะ! ห้ามแตะต้องเด็กคนนี้!' },
  { id: '08', at: 48.02, max: 7.04, who: 'narrator', text: 'นิลกางผ้าคลุมขวางไว้ทัน แสงจ้าชนเต็มแรง ตูม! ประกายกระเด็นไปทั่วห้อง' },
  { id: '09', at: 56.12, max: 3.96, who: 'glare', text: 'แกเป็นแค่เงา! ที่ไหนมีแสง เงาก็ต้องหลบไป!' },
  { id: '10', at: 61.32, max: 7.51, who: 'narrator', text: 'แสงจ้ายิงลำแสงไม่ยั้ง ฉิว! ฉิว! นิลม้วนตัวหลบ แล้วแผ่เป็นกำแพงมืดกั้นไว้' },
  { id: '11', at: 70.18, max: 5.10, who: 'narrator', text: 'แสงจ้าแตกตัวเป็นลูกไฟนับร้อย บินวนส่องทุกซอกทุกมุม' },
  { id: '12', at: 76.33, max: 3.28, who: 'nil', text: 'ไม่ว่าเธอจะส่องมาทางไหน ฉันก็จะอยู่ตรงนั้น' },
  { id: '13', at: 80.87, max: 9.01, who: 'narrator', text: 'ลูกไฟพุ่งไปทางไหน เงานิลก็ยืดตามไป ข้างตู้ ใต้เตียง หลังตุ๊กตา ปกป้องน้ำหวานไว้ทุกด้าน' },
  { id: '14', at: 90.93, max: 4.39, who: 'glare', text: 'งั้นฉันจะสว่างให้มากกว่านี้! สว่างจนแกไม่มีที่ซ่อน!' },
  { id: '15', at: 96.77, max: 6.66, who: 'narrator', text: 'แสงจ้ารวมตัวกลับเป็นดวงเดียว แล้วโหมแสงจนห้องขาวโพลน... แต่ประหลาดจัง' },
  { id: '16', at: 104.99, max: 6.09, who: 'narrator', text: 'ยิ่งแสงจ้าสว่างเท่าไหร่ เงานิลก็ยิ่งใหญ่ขึ้นเท่านั้น ใหญ่จนเต็มกำแพง' },
  { id: '17', at: 112.13, max: 4.85, who: 'nil', text: 'เธอลืมไปหรือเปล่า ทุกที่ที่มีแสง ย่อมมีเงาอยู่ด้วยเสมอ' },
  { id: '18', at: 118.43, max: 7.73, who: 'narrator', text: 'นิลโอบเงาครอบแสงจ้าไว้ แสงค่อยๆ หรี่ลง ประกายสีรุ้งก็ลอยกลับไปหาน้ำหวานจนหมด' },
  { id: '19', at: 127.22, max: 4.28, who: 'glare', text: 'ปล่อยฉันนะ... ฉันแค่อยากสว่างเหมือนรอยยิ้มของเด็กๆ บ้าง...' },
  { id: '20', at: 132.54, max: 5.54, who: 'nil', text: 'ความสดใสขโมยไม่ได้หรอก แต่ถ้าเธอส่องแสงให้เด็กๆ เขาจะยิ้มให้เธอเอง' },
  { id: '21', at: 139.84, max: 6.10, who: 'narrator', text: 'คืนนั้น แสงจ้ากลายเป็นไฟดวงเล็กข้างเตียง ส่องแสงนุ่มๆ ให้น้ำหวาน' },
  { id: '22', at: 146.99, max: 4.93, who: 'namwan', text: 'ราตรีสวัสดิ์นะ ไฟดวงน้อย... ราตรีสวัสดิ์นะ เงาใจดี' },
  { id: '23', at: 153.47, max: 7.84, who: 'narrator', text: 'ตั้งแต่นั้นมา แสงกับเงาก็ช่วยกันเฝ้าเด็กๆ ทุกคืน เพราะแสงที่ดีที่สุด คือแสงที่แบ่งปัน' },
];
const TALK_DEFAULT = DIALOGUE.filter(d => d.who !== 'narrator').map(d => [d.who, d.at, d.at + d.max * .85]);
const TALK = {};
function setTalk(t) {
  for (const k in TALK) delete TALK[k];
  const spans = (typeof TALK_SPANS !== 'undefined' && TALK_SPANS) || TALK_DEFAULT;
  for (const [who, a, b] of spans) if (t >= a && t <= b) TALK[who] = true;
}
function talkMouth(who, base) {
  if (!TALK[who]) return base;
  const k = Math.sin(T * 17) + .6 * Math.sin(T * 7.3);
  return k > .9 ? 'open' : k > -.2 ? 'o' : (base === 'frown' || base === 'wobble' ? base : 'cat');
}
if (typeof module !== 'undefined') module.exports = { DIALOGUE };
