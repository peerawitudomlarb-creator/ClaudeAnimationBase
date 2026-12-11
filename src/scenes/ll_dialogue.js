// ll_dialogue.js: every spoken line of "เจ้าขายาว" (180 s). who = narrator | mom | panpan | long.
// TALK is set every frame from TALK_SPANS (ll_talk.js, written by the mixer) or, until there are clips, TALK_DEFAULT.
const DIALOGUE = [
  { id: '01', at: 1.00, max: 6.78, who: 'narrator', text: 'คืนหนึ่งที่ฝนตกพรำๆ ลมพัดใบไม้ดังซ่า... ซ่า... อยู่ข้างนอก' },
  { id: '02', at: 8.83, max: 5.70, who: 'narrator', text: 'เด็กชายปันปันนอนขดตัวอยู่ใต้ผ้าห่มผืนหนา ในห้องที่ปิดไฟมืดสนิท' },
  { id: '03', at: 15.58, max: 6.71, who: 'narrator', text: 'แสงสลัวจากเสาไฟลอดผ้าม่านเข้ามา ทำให้เงาตู้เสื้อผ้าเป็นรูปร่างประหลาดบนกำแพง' },
  { id: '04', at: 23.34, max: 3.03, who: 'mom', text: 'ห้ามแอบลืมตามองมุมห้องหลังเที่ยงคืนนะลูก' },
  { id: '05', at: 26.83, max: 3.20, who: 'mom', text: 'แล้วห้ามให้นิ้วเท้าโผล่ออกมาจากผ้าห่มเด็ดขาด' },
  { id: '06', at: 30.47, max: 5.31, who: 'mom', text: 'คืนฝนตกลมแรงแบบนี้ เจ้าขายาวจะออกมาตามหาเด็กที่ไม่ยอมหลับ' },
  { id: '07', at: 37.13, max: 1.69, who: 'panpan', text: 'ฮึๆ นิทานหลอกเด็กชัดๆ' },
  { id: '08', at: 39.87, max: 5.81, who: 'narrator', text: 'ปันปันแอบลืมตาจ้องเพดานเล่น จนเข็มนาฬิกาเดินมาชนกันที่เลขสิบสอง' },
  { id: '09', at: 47.43, max: 3.03, who: 'narrator', text: 'ติ๊ง... ต่อง... เที่ยงคืนพอดี' },
  { id: '10', at: 52.10, max: 8.34, who: 'narrator', text: 'ทันใดนั้น อากาศก็เย็นเยือก ลมข้างนอกเงียบกริบ เงียบจนได้ยินเสียงหัวใจตัวเอง ตึก... ตึก...' },
  { id: '11', at: 61.49, max: 8.16, who: 'narrator', text: 'แล้วจู่ๆ ก็มีเสียงจากมุมมืดข้างตู้เสื้อผ้า แกรก... แกรก... เหมือนเล็บยาวๆ ขูดไม้' },
  { id: '12', at: 71.30, max: 4.34, who: 'narrator', text: 'ประตูตู้ค่อยๆ แง้มออกช้าๆ เอี๊ยดดด...' },
  { id: '13', at: 77.19, max: 7.94, who: 'narrator', text: 'เงาดำผอมสูงยืดตัวออกมาจนหัวเกือบชนเพดาน ดวงตาสีเหลืองเรืองแสง หันขวับมาทางเตียง' },
  { id: '14', at: 86.18, max: 7.78, who: 'narrator', text: 'ฟุดฟิด... ฟุดฟิด... มันสูดดมกลิ่น แล้วก้าวเข้ามา ตึก... ตึก... จนหยุดกึกข้างเตียง!' },
  { id: '15', at: 95.01, max: 4.97, who: 'narrator', text: 'มันก้มลงมาชิดผ้าห่ม ลมหายใจเย็นเฉียบ แล้วกระซิบว่า' },
  { id: '16', at: 101.63, max: 4.01, who: 'long', text: 'ได้กลิ่นเด็กยังไม่หลับ... อยู่แถวนี้หรือเปล่าน้า...' },
  { id: '17', at: 106.69, max: 5.18, who: 'narrator', text: 'ปันปันกลั้นหายใจ หลับตาปี๋ ไม่กล้าขยับแม้แต่ปลายนิ้ว' },
  { id: '18', at: 112.92, max: 7.77, who: 'narrator', text: 'เจ้าขายาวเดินวนรอบเตียงสองรอบ ไม่เห็นใครขยับ ก็ถอนหายใจ แล้วเดินกลับเข้าไปในความมืด' },
  { id: '19', at: 122.64, max: 6.50, who: 'narrator', text: 'ปันปันเกือบจะโล่งอกแล้ว... แต่ลืมไปสนิทว่า นิ้วเท้าข้างหนึ่งโผล่พ้นผ้าห่มออกมา!' },
  { id: '20', at: 130.48, max: 9.39, who: 'narrator', text: 'ดวงตาสีเหลืองหันกลับมาเห็นพอดี มันย่องกลับมาช้าๆ ยื่นมือดำยาวเข้ามาใกล้ปลายเท้า แล้วแสยะยิ้มกว้าง' },
  { id: '21', at: 140.92, max: 6.62, who: 'long', text: 'เจอตัวแล้ว! เด็กดื้อที่ไม่ยอมห่มผ้า... คืนนี้ฉันจะไปตรวจเด็กคนอื่นต่อด้วยนะ' },
  { id: '22', at: 148.59, max: 5.37, who: 'long', text: 'ไหนดูซิ... เด็กคนไหนยังไม่ยอมหลับ หรือเอาเท้าโผล่ออกมานอกผ้าห่มอีกไหม...' },
  { id: '23', at: 156.12, max: 0.76, who: 'long', text: 'แฮ่!' },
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
