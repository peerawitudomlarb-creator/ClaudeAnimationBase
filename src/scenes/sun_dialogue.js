// sun_dialogue.js: every spoken line of "ตะวันกับโลกน้อย" (180 s). who = narrator | sun | earth | comet.
// TALK is set every frame from TALK_SPANS (sun_talk.js, written by the mixer) or, until there are clips, TALK_DEFAULT.
const DIALOGUE = [
  { id: '01', at: 1.00, max: 7.30, who: 'narrator', text: 'นานมาแล้ว ในท้องฟ้าที่มืดและกว้างใหญ่ มีดวงไฟที่สว่างที่สุด ชื่อว่า "ตะวัน"' },
  { id: '02', at: 9.50, max: 5.50, who: 'narrator', text: 'ไม่ไกลจากเขา มีดาวดวงเล็กสีฟ้าสลับเขียว ชื่อว่า "โลกน้อย"' },
  { id: '03', at: 16.20, max: 6.20, who: 'narrator', text: 'โลกน้อยมีทะเลสีฟ้า ป่าสีเขียว และสัตว์ตัวเล็กตัวน้อยเต็มไปหมด' },
  { id: '04', at: 23.60, max: 4.80, who: 'earth', text: 'ตะวันจ๋า แสงของเธอทำให้ดอกไม้บานเต็มเลย ขอบคุณนะ!' },
  { id: '05', at: 29.60, max: 2.80, who: 'sun', text: 'ฮ่าๆ ด้วยความยินดีจ้ะ โลกน้อย' },
  { id: '06', at: 33.60, max: 5.90, who: 'narrator', text: 'แต่ทุกครั้งที่โลกน้อยหมุนตัว ครึ่งหนึ่งของเธอจะมืดและหนาว' },
  { id: '07', at: 40.70, max: 4.60, who: 'earth', text: 'ตะวันไปไหนแล้ว... ทำไมทิ้งฉันไว้ในความมืดล่ะ' },
  { id: '08', at: 47.10, max: 5.60, who: 'narrator', text: 'คืนหนึ่ง ดาวหางตัวแสบ หางยาวเป็นประกาย พุ่งวืดผ่านมาพอดี' },
  { id: '09', at: 53.90, max: 7.50, who: 'comet', text: 'ฮิๆ ถ้าตะวันรักเธอจริง ทำไมไม่เข้ามาใกล้ๆ ล่ะ ดูฉันสิ บินเข้าไปใกล้เขาได้เลย!' },
  { id: '10', at: 62.60, max: 7.60, who: 'narrator', text: 'ว่าแล้วดาวหางก็พุ่งเข้าหาตะวัน ยิ่งใกล้ หางน้ำแข็งก็ยิ่งละลาย ฟู่... ฟู่...' },
  { id: '11', at: 71.40, max: 3.60, who: 'comet', text: 'โอ๊ยๆ ร้อนๆๆ! หางฉันหดหมดแล้ว! ไปดีกว่า!' },
  { id: '12', at: 76.80, max: 6.30, who: 'earth', text: 'ตะวัน... ฉันอยากอยู่ใกล้เธอมากกว่านี้ ทำไมเธอถึงอยู่ไกลจังล่ะ' },
  { id: '13', at: 84.30, max: 4.50, who: 'narrator', text: 'ตะวันนิ่งไปครู่หนึ่ง แล้วตอบด้วยเสียงอ่อนโยน' },
  { id: '14', at: 90.60, max: 8.70, who: 'sun', text: 'ถ้าฉันเข้าไปใกล้กว่านี้ ทะเลของเธอจะเดือด แต่ถ้าฉันถอยห่างออกไป เธอจะหนาวจนเป็นน้ำแข็ง' },
  { id: '15', at: 100.50, max: 5.50, who: 'sun', text: 'ฉันเลยอยู่ตรงนี้ ตรงที่พอดีที่สุด... ให้เธออบอุ่นพอดี' },
  { id: '16', at: 107.20, max: 3.90, who: 'earth', text: 'แล้วตอนกลางคืนล่ะ... ทำไมเธอทิ้งฉันไป' },
  { id: '17', at: 112.90, max: 9.20, who: 'sun', text: 'ฉันไม่เคยไปไหนเลยนะ กลางคืนคือตอนที่เธอหันหลังไปพักผ่อน ส่วนอีกฝั่ง ฉันก็ยังส่องแสงให้อยู่' },
  { id: '18', at: 123.30, max: 8.00, who: 'narrator', text: 'โลกน้อยลองหมุนตัวช้าๆ ฝั่งหนึ่งเด็กๆ กำลังหลับฝันดี อีกฝั่งกำลังวิ่งเล่นกลางแดด' },
  { id: '19', at: 132.50, max: 6.30, who: 'narrator', text: 'และยามค่ำคืน ก็ยังมีพระจันทร์ คอยสะท้อนแสงของตะวันมาส่องทางให้' },
  { id: '20', at: 140.00, max: 4.10, who: 'earth', text: 'ที่แท้... เธอก็อยู่ตรงนี้มาตลอดเลยนี่นา' },
  { id: '21', at: 145.30, max: 1.30, who: 'sun', text: 'ตลอดไปเลยจ้ะ' },
  { id: '22', at: 148.40, max: 8.90, who: 'narrator', text: 'ตั้งแต่วันนั้น โลกน้อยก็เต้นรำวนรอบตะวัน ครบหนึ่งรอบคือหนึ่งปี ไม่ใกล้เกินไป ไม่ไกลเกินไป' },
  { id: '23', at: 158.50, max: 5.50, who: 'narrator', text: 'เพราะบางครั้ง การรักใครสักคน ก็คือการอยู่ในระยะที่พอดี' },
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
