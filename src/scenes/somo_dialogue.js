// somo_dialogue.js: every spoken line of "ส้มโอกับถ่าน และดวงดาวที่หล่นจากฟ้า" (180 s), placed on its shot.
//   at = when the line starts (video seconds), max = the room it has. who = narrator | somo | than | star.
// Mouths flap while a character speaks: TALK is set every frame from TALK_SPANS (somo_talk.js, written by the mixer
// from the real clips) or, until there are clips, from TALK_DEFAULT (at .. at + 85% of max).
const DIALOGUE = [
  { id: '01', at: 1.0, max: 6.0, who: 'narrator', text: 'ในหมู่บ้านเล็กๆ ริมทะเล มีบ้านไม้หลังหนึ่ง ตั้งอยู่ไม่ไกลจากประภาคาร' },
  { id: '02', at: 8.0, max: 4.5, who: 'narrator', text: 'ใต้ถุนบ้านหลังนั้น มีแมวสองตัวอาศัยอยู่ด้วยกัน' },
  { id: '03', at: 13.5, max: 6.0, who: 'narrator', text: 'ตัวหนึ่งคือส้มโอ แมวส้มอ้วนกลม ชอบกิน ชอบนอน และหัวเราะเสียงดัง' },
  { id: '04', at: 20.5, max: 2.5, who: 'somo', text: 'ปลาทูหอมจังเลย!' },
  { id: '05', at: 24.0, max: 7.0, who: 'narrator', text: 'อีกตัวคือถ่าน แมวดำผอมเพรียว พูดน้อย ตาสีอำพัน ชอบนั่งดูดาวบนหลังคาทุกคืน' },
  { id: '06', at: 32.0, max: 4.5, who: 'narrator', text: 'แต่คนในหมู่บ้าน เชื่อกันว่าแมวดำนำโชคร้าย' },
  { id: '07', at: 37.5, max: 4.0, who: 'narrator', text: 'เด็กๆ วิ่งหนีทุกครั้งที่ถ่านเดินผ่าน' },
  { id: '08', at: 42.5, max: 3.0, who: 'than', text: 'ไม่เป็นไร... ฉันชินแล้ว' },
  { id: '09', at: 46.5, max: 5.5, who: 'somo', text: 'แกดำแล้วไงล่ะ ฉันก็ส้ม ไม่เห็นมีใครบอกว่าฉันนำโชคดีเลย' },
  { id: '10', at: 53.0, max: 3.5, who: 'narrator', text: 'ส้มโอว่า พลางแบ่งปลาทูให้ครึ่งตัว' },
  { id: '11', at: 58.0, max: 4.5, who: 'narrator', text: 'คืนหนึ่ง ขณะที่ทั้งคู่นอนดูฟ้าอยู่บนหลังคา' },
  { id: '12', at: 63.5, max: 4.5, who: 'narrator', text: 'ดาวดวงเล็กๆ ก็ร่วงลงมา ตกในป่าหลังหมู่บ้าน' },
  { id: '13', at: 69.0, max: 1.8, who: 'somo', text: 'ไปดูกัน!' },
  { id: '14', at: 71.5, max: 4.0, who: 'narrator', text: 'ส้มโอกระโดดลงทันที ถ่านถอนหายใจ แล้วตามไป' },
  { id: '15', at: 77.0, max: 5.0, who: 'narrator', text: 'ในป่ามืดสนิท ส้มโอมองแทบไม่เห็น ชนต้นไม้ไปสามต้น' },
  { id: '16', at: 83.0, max: 1.0, who: 'somo', text: 'โอ๊ย!' },
  { id: '17', at: 85.0, max: 6.0, who: 'narrator', text: 'แต่ถ่านเดินได้คล่องแคล่ว ขนสีดำกลืนไปกับความมืด มีแค่ดวงตาสีอำพันที่ส่องนำทาง' },
  { id: '18', at: 93.2, max: 2.0, who: 'than', text: 'เกาะหางฉันไว้' },
  { id: '19', at: 95.5, max: 4.5, who: 'narrator', text: 'ในพุ่มไม้ มีก้อนแสงเล็กๆ สั่นระริก และร้องไห้อยู่' },
  { id: '20', at: 101.0, max: 5.5, who: 'star', text: 'ฉันกลับบ้านไม่ได้แล้ว... ถ้าฟ้าสาง แสงฉันจะดับไปตลอดกาล' },
  { id: '21', at: 108.0, max: 3.0, who: 'narrator', text: 'ส้มโอคิดอยู่นาน แล้วก็ร้องขึ้นว่า' },
  { id: '22', at: 111.5, max: 3.0, who: 'somo', text: 'ประภาคาร! ที่สูงที่สุดในหมู่บ้าน!' },
  { id: '23', at: 116.0, max: 6.5, who: 'narrator', text: 'ถ่านนำทางในความมืด ส้มโอโอบดาวไว้ด้วยตัวกลมๆ อุ่นๆ ไม่ให้แสงหรี่ลง' },
  { id: '24', at: 124.0, max: 5.5, who: 'narrator', text: 'พอถึงยอดประภาคาร ส้มโอดันถ่านขึ้นไปบนราวเหล็กที่สูงที่สุด' },
  { id: '25', at: 131.0, max: 1.8, who: 'somo', text: 'ไปเลย ถ่าน!' },
  { id: '26', at: 134.0, max: 4.0, who: 'narrator', text: 'ถ่านคาบดาวน้อยไว้เบาๆ แล้วกระโดดสุดแรง' },
  { id: '27', at: 140.0, max: 4.0, who: 'narrator', text: 'ดาวน้อยลอยกลับขึ้นฟ้า ทันก่อนรุ่งสาง' },
  { id: '28', at: 145.0, max: 1.5, who: 'star', text: 'ขอบคุณนะ!' },
  { id: '29', at: 148.5, max: 5.5, who: 'narrator', text: 'เช้านั้น ชาวประมงเห็นแมวสองตัว นอนหลับขดกันอยู่บนยอดประภาคาร' },
  { id: '30', at: 155.0, max: 7.0, who: 'narrator', text: 'นับแต่นั้น ทุกคืนจะมีดาวดวงหนึ่งกะพริบสว่างเหนือหมู่บ้าน นำเรือทุกลำกลับฝั่งอย่างปลอดภัย' },
  { id: '31', at: 163.5, max: 6.5, who: 'narrator', text: 'และเด็กๆ ก็ไม่วิ่งหนีถ่านอีกเลย เพราะเชื่อกันใหม่ว่า แมวดำนำทางกลับบ้าน' },
  { id: '32', at: 171.5, max: 7.0, who: 'narrator', text: 'อย่าตัดสินใครจากสีภายนอก เพราะสิ่งที่คนมองว่าข้อเสีย อาจนำทางเราในคืนที่มืดที่สุด' },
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
