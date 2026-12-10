// moon_dialogue.js: every spoken line of "ทะเลที่หลงรักพระจันทร์" (180 s). who = narrator | sea | moon | star.
// TALK is set every frame from TALK_SPANS (moon_talk.js, written by the mixer) or, until there are clips, TALK_DEFAULT.
const DIALOGUE = [
  { id: '01', at: 1.0, max: 6.0, who: 'narrator', text: 'เมื่อนานมาแล้ว ก่อนที่ใครจะตั้งชื่อให้ดวงดาว มีทะเลผืนหนึ่งชื่อคราม' },
  { id: '02', at: 8.0, max: 5.5, who: 'narrator', text: 'ครามไม่เคยอยู่นิ่ง คลื่นซัดไปมาทั้งวัน ฟองขาวแตกกระจายไม่หยุด' },
  { id: '03', at: 14.5, max: 2.5, who: 'sea', text: 'ฮ่าๆ! วันนี้ลมดีจัง!' },
  { id: '04', at: 18.0, max: 4.5, who: 'narrator', text: 'จะหัวเราะหรือร้องไห้ ก็เสียงดังลั่นไปทั้งชายฝั่ง' },
  { id: '05', at: 24.0, max: 4.0, who: 'narrator', text: 'แต่มีอยู่ช่วงเดียว ที่ครามเงียบลง' },
  { id: '06', at: 29.0, max: 3.0, who: 'narrator', text: 'คือตอนที่พระจันทร์ขึ้น' },
  { id: '07', at: 33.0, max: 6.5, who: 'narrator', text: 'พระจันทร์ดวงนั้นชื่อนวล นวลลอยอยู่บนฟ้าเพียงลำพังทุกคืน' },
  { id: '08', at: 41.0, max: 7.0, who: 'narrator', text: 'ส่องแสงสีเงินให้ต้นไม้ ภูเขา และหลังคาบ้าน แต่ไม่มีอะไรส่องแสงกลับขึ้นไปหาเธอเลย' },
  { id: '09', at: 49.0, max: 4.5, who: 'sea', text: 'เธอสวยจัง... อยากแตะเธอสักครั้งก็ยังดี' },
  { id: '10', at: 54.5, max: 5.5, who: 'narrator', text: 'ครามจึงยกคลื่นขึ้นสูง สูงขึ้น สูงขึ้นอีก จนน้ำท่วมหาดทราย' },
  { id: '11', at: 61.0, max: 7.5, who: 'narrator', text: 'คนบนฝั่งเรียกมันว่าน้ำขึ้น แต่ไม่มีใครรู้ว่า ทะเลกำลังเขย่งเท้าหาคนที่ตัวเองรัก' },
  { id: '12', at: 69.5, max: 4.5, who: 'star', text: 'คิกๆ ทะเลจะไปแตะพระจันทร์ได้ยังไง ไกลออกไปตั้งไกล' },
  { id: '13', at: 75.0, max: 5.5, who: 'narrator', text: 'ครามไม่ยอมแพ้ ทุกคืนเขาซัดคลื่นให้สูงขึ้น และแรงขึ้น' },
  { id: '14', at: 82.0, max: 7.0, who: 'narrator', text: 'แต่ยิ่งดิ้นรนเท่าไร เงาของนวลบนผิวน้ำ ก็ยิ่งแตกกระจายเป็นเศษแสงนับพันชิ้น' },
  { id: '15', at: 90.0, max: 5.5, who: 'moon', text: 'ทุกครั้งที่ฉันมองลงไป ฉันเห็นตัวเองแตกเป็นเสี่ยงๆ' },
  { id: '16', at: 96.5, max: 4.0, who: 'moon', text: 'ไม่เคยมีใครเห็นฉันทั้งดวงเลย' },
  { id: '17', at: 102.0, max: 5.5, who: 'narrator', text: 'ลมพัดคำนั้นลงไปถึงคราม ครามได้ยินแล้วก็เศร้าใจ' },
  { id: '18', at: 109.0, max: 6.0, who: 'narrator', text: 'เขาเพิ่งเข้าใจว่า ความพยายามทั้งหมดของเขา คือสิ่งที่ทำให้เธอแตกสลาย' },
  { id: '19', at: 116.0, max: 5.0, who: 'narrator', text: 'คืนต่อมา ครามจึงทำสิ่งที่ไม่เคยทำมาก่อน... เขาหยุดนิ่ง' },
  { id: '20', at: 122.0, max: 6.5, who: 'narrator', text: 'ไม่มีคลื่น ไม่มีฟอง ทะเลทั้งผืนสงบราวกับกระจกบานใหญ่ที่สุดในโลก' },
  { id: '21', at: 129.5, max: 5.0, who: 'narrator', text: 'แล้วนวลก็มองลงมา เป็นครั้งแรกที่เธอเห็นตัวเองครบทั้งดวง' },
  { id: '22', at: 135.5, max: 4.0, who: 'moon', text: 'นี่ฉันหรือ... ฉันไม่เคยรู้เลยว่าตัวเองเป็นแบบนี้' },
  { id: '23', at: 140.0, max: 6.0, who: 'sea', text: 'เธอเป็นแบบนี้มาตลอด ฉันแค่เพิ่งเรียนรู้ที่จะนิ่งพอ จะเก็บเธอไว้ได้ทั้งดวง' },
  { id: '24', at: 146.5, max: 6.5, who: 'narrator', text: 'คืนนั้น นวลทอดแสงสีเงินเป็นทางยาวลงมาบนผิวน้ำ ชาวประมงเรียกมันว่าสะพานจันทร์' },
  { id: '25', at: 153.5, max: 4.5, who: 'narrator', text: 'แต่ทะเลกับพระจันทร์รู้ดี ว่ามันคือทางที่ทั้งสองใช้เดินมาหากัน' },
  { id: '26', at: 158.5, max: 5.5, who: 'narrator', text: 'ทุกคืนวันเพ็ญ ครามจะสงบนิ่ง และนวลจะส่องแสงสว่างที่สุดในรอบเดือน' },
  { id: '27', at: 164.5, max: 6.0, who: 'narrator', text: 'ส่วนน้ำขึ้นน้ำลงทุกวันนี้ ก็เพราะนวลเองก็แอบดึงทะเลเข้าหาตัวเบาๆ เหมือนกัน' },
  { id: '28', at: 171.5, max: 7.0, who: 'narrator', text: 'ความรักไม่ใช่การไขว่คว้าให้ได้มาครอบครอง แต่คือการสงบพอ ที่จะมองเห็นอีกคนได้ครบทั้งดวง' },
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
