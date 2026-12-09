// tahook_dialogue.js: every spoken line of "Ta-Hook and the Night's Basket" (180 s), placed on its shot.
//   at  = when the line starts (video seconds), max = how long it may run before the next line or shot needs the room.
//   who = narrator | owl (Ta-Hook) | squirrel (Jiw). The narration is condensed from the original story to fit 180 s.
// The mouths flap while a character speaks: TALK is set every frame from TALK_SPANS (written by the mixer from the real
// clips) or, until there are clips, from TALK_DEFAULT (at .. at + 85% of max).
const DIALOGUE = [
  // 1 · the forest sleeps
  { id: '01', at: 1.0, max: 6.6, who: 'narrator', text: 'ลึกเข้าไปในป่าสนที่เงียบสงบ ยามพระจันทร์ลอยเด่น สรรพสัตว์ต่างพากันหลับใหล' },
  // 2 · the orange window
  { id: '02', at: 8.3, max: 5.5, who: 'narrator', text: 'มีเพียงหน้าต่างบานเล็กบนโพรงไม้สูง ที่ยังส่องแสงสีส้มนวลตาอยู่เสมอ' },
  // 3 · Ta-Hook
  { id: '03', at: 14.4, max: 6.2, who: 'narrator', text: 'ที่นั่นคือบ้านของตาฮูก นกฮูกชราขนสีน้ำตาลเทา ผู้มีแววตาใจดี' },
  // 4 · not a hunter
  { id: '04', at: 21.3, max: 5.4, who: 'narrator', text: 'ตาฮูกไม่ได้ตื่นขึ้นมาล่าเหยื่อ เหมือนนกฮูกตัวอื่น' },
  // 5 · warm milk
  { id: '05', at: 27.3, max: 7.5, who: 'narrator', text: 'แต่ตื่นมาต้มนมอุ่นๆ ผสมน้ำผึ้งและดอกคาโมมายล์ ไว้ต้อนรับใครก็ตามที่ยังข่มตาหลับไม่ลง' },
  // 6 · cold wind
  { id: '06', at: 35.3, max: 4.5, who: 'narrator', text: 'คืนหนึ่ง ลมหนาวพัดผ่านยอดสน จนเกิดเสียงหวีดหวิว' },
  // 7 · knock knock (the door jumps on each "ก๊อก")
  { id: '07', at: 40.2, max: 4.6, who: 'narrator', text: 'แล้วก็มีเสียงเคาะประตูดังขึ้น... ก๊อก... ก๊อก...' },
  // 8 · Jiw at the door
  { id: '08', at: 45.6, max: 7.2, who: 'narrator', text: 'ตาฮูกเปิดประตู ก็พบเจ้าจิ๋ว กระรอกน้อยหางฟู ยืนกอดอกตัวสั่น หูลู่ ขอบตาแดงก่ำ' },
  // 9 · come in
  { id: '09', at: 54.0, max: 3.4, who: 'owl', text: 'เข้ามาข้างในก่อนสิ เจ้าหนู' },
  // 10 · the big sigh
  { id: '10', at: 58.4, max: 7.4, who: 'narrator', text: 'ข้างในอบอวลด้วยกลิ่นน้ำผึ้งและสมุนไพร เจ้าจิ๋วนั่งลงบนเบาะมอสส์ แล้วถอนหายใจเฮือกใหญ่' },
  // 11 · warm milk for you
  { id: '11', at: 66.3, max: 2.6, who: 'owl', text: 'นอนไม่หลับอีกแล้วหรือ' },
  // 12 · a racing heart
  { id: '12', at: 73.4, max: 5.8, who: 'squirrel', text: 'ครับ... พอล้มตัวลงนอนทีไร หัวใจผมก็เต้นแรงทุกที' },
  // 13 · the worries pop up, one per line
  { id: '13', at: 80.3, max: 3.8, who: 'squirrel', text: 'ผมกลัวว่าพรุ่งนี้จะหาลูกโอ๊กไม่เจอ' },
  { id: '14', at: 84.3, max: 3.8, who: 'squirrel', text: 'ถ้าฝนตก รังของผมจะรั่วไหม' },
  { id: '15', at: 88.3, max: 3.6, who: 'squirrel', text: 'ถ้าผมทำผิดล่ะ... ผมลืมวิธีหลับไปแล้วครับ' },
  // 14 · the blanket
  { id: '16', at: 92.3, max: 5.5, who: 'narrator', text: 'ตาฮูกยิ้มอย่างเข้าใจ แล้วหยิบผ้าห่มนุ่มๆ มาคลุมไหล่ให้' },
  // 15 · day and night
  { id: '17', at: 98.3, max: 5.6, who: 'owl', text: 'รู้ไหม... กลางวันมีไว้คิดและแก้ปัญหา แต่กลางคืนไม่ได้มีไว้ทำแบบนั้นเลย' },
  // 16 · what is the night for?
  { id: '18', at: 104.9, max: 2.9, who: 'squirrel', text: 'แล้วกลางคืนมีไว้ทำอะไรครับ' },
  // 17 · the night's basket
  { id: '19', at: 108.4, max: 4.3, who: 'owl', text: 'กลางคืนก็เหมือนตะกร้าใบใหญ่ที่แสนอ่อนโยน' },
  { id: '20', at: 113.2, max: 4.4, who: 'owl', text: 'ให้เราวางเรื่องกังวลลงไปพักไว้ก่อน' },
  // 18 · blow them into the basket
  { id: '21', at: 118.4, max: 5.2, who: 'owl', text: 'แค่ชั่วคราวนะ... พอพระอาทิตย์ขึ้น ค่อยหยิบมาจัดการทีละเรื่อง' },
  // 19 · the sack by the door
  { id: '22', at: 128.3, max: 4.4, who: 'owl', text: 'วางถุงความคิดหนักๆ ไว้ข้างประตูก่อนนะ' },
  // 20 · the warm sip
  { id: '23', at: 135.6, max: 8.6, who: 'narrator', text: 'เจ้าจิ๋วจิบนมอุ่นๆ ความหวานละมุนไหลผ่านลำคอ แผ่ซ่านไปจนถึงปลายหางฟูๆ ความกังวลค่อยๆ ละลายหายไป' },
  // 21 · the lullaby
  { id: '24', at: 145.5, max: 6.6, who: 'narrator', text: 'ตาฮูกเอนหลังบนเก้าอี้โยก แล้วฮัมเพลงกล่อมเบาๆ คลอเสียงฟืนในเตา... กรอบแกรบ' },
  // 22 · asleep
  { id: '25', at: 155.8, max: 8.6, who: 'narrator', text: 'เปลือกตาของเจ้าจิ๋วค่อยๆ หนักขึ้น ไม่นานนัก เจ้ากระรอกน้อยก็ขดตัวหลับปุ๋ย โดยไม่มีเรื่องกังวลตามเข้าไปในฝันเลย' },
  // 23 · tucked in; morning will come
  { id: '26', at: 165.4, max: 5.6, who: 'narrator', text: 'ตาฮูกห่มผ้าให้ถึงปลายคาง แล้วหันไปมองท้องฟ้านอกหน้าต่าง' },
  { id: '27', at: 171.3, max: 7.8, who: 'narrator', text: 'ไม่ว่าค่ำคืนจะยาวนานแค่ไหน เช้าวันใหม่จะมาถึงเสมอ และหน้าที่ของค่ำคืน ก็คือโอบกอดให้ทุกคนได้พักผ่อน' },
];
const TALK_DEFAULT = DIALOGUE.filter(d => d.who !== 'narrator').map(d => [d.who, d.at, d.at + d.max * .85]);

// Lip flap: setTalk(t) fills TALK for this frame; talkMouth swaps the mouth while that character speaks.
const TALK = {};
function setTalk(t) {
  for (const k in TALK) delete TALK[k];
  const spans = (typeof TALK_SPANS !== 'undefined' && TALK_SPANS) || TALK_DEFAULT;
  for (const [who, a, b] of spans) if (t >= a && t <= b) TALK[who] = true;
}
function talkMouth(who, base) {
  if (!TALK[who]) return base;
  const k = Math.sin(T * 17) + .6 * Math.sin(T * 7.3);
  return k > .9 ? 'open' : k > -.2 ? 'o' : (base === 'frown' || base === 'wobble' ? base : 'smile');
}
if (typeof module !== 'undefined') module.exports = { DIALOGUE };
