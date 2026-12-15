// sun_dialogue.js: every spoken line of "ตะวันกับโลกน้อย" (180 s). who = narrator | sun | earth | comet.
// TALK is set every frame from TALK_SPANS (sun_talk.js, written by the mixer) or, until there are clips, TALK_DEFAULT.
const DIALOGUE = [
  { id: '01', at: 1.00, max: 7.80, who: 'narrator', text: 'นานมาแล้ว ในท้องฟ้าที่มืดและกว้างใหญ่ มีดวงไฟที่สว่างที่สุด ชื่อว่า "ตะวัน"' },
  { id: '02', at: 9.85, max: 5.96, who: 'narrator', text: 'ไม่ไกลจากเขา มีดาวดวงเล็กสีฟ้าสลับเขียว ชื่อว่า "โลกน้อย"' },
  { id: '03', at: 16.86, max: 6.01, who: 'narrator', text: 'โลกน้อยมีทะเลสีฟ้า ป่าสีเขียว และสัตว์ตัวเล็กตัวน้อยเต็มไปหมด' },
  { id: '04', at: 23.93, max: 5.03, who: 'earth', text: 'ตะวันจ๋า แสงของเธอทำให้ดอกไม้บานเต็มเลย ขอบคุณนะ!' },
  { id: '05', at: 30.01, max: 3.01, who: 'sun', text: 'ฮ่าๆ ด้วยความยินดีจ้ะ โลกน้อย' },
  { id: '06', at: 34.47, max: 4.86, who: 'narrator', text: 'แต่ทุกครั้งที่โลกน้อยหมุนตัว ครึ่งหนึ่งของเธอจะมืดและหนาว' },
  { id: '07', at: 40.38, max: 3.82, who: 'earth', text: 'ตะวันไปไหนแล้ว... ทำไมทิ้งฉันไว้ในความมืดล่ะ' },
  { id: '08', at: 45.75, max: 6.10, who: 'narrator', text: 'คืนหนึ่ง ดาวหางตัวแสบ หางยาวเป็นประกาย พุ่งวืดผ่านมาพอดี' },
  { id: '09', at: 52.90, max: 6.93, who: 'comet', text: 'ฮิๆ ถ้าตะวันรักเธอจริง ทำไมไม่เข้ามาใกล้ๆ ล่ะ ดูฉันสิ บินเข้าไปใกล้เขาได้เลย!' },
  { id: '10', at: 60.88, max: 8.70, who: 'narrator', text: 'ว่าแล้วดาวหางก็พุ่งเข้าหาตะวัน ยิ่งใกล้ หางน้ำแข็งก็ยิ่งละลาย ฟู่... ฟู่...' },
  { id: '11', at: 70.63, max: 4.22, who: 'comet', text: 'โอ๊ยๆ ร้อนๆๆ! หางฉันหดหมดแล้ว! ไปดีกว่า!' },
  { id: '12', at: 76.40, max: 5.15, who: 'earth', text: 'ตะวัน... ฉันอยากอยู่ใกล้เธอมากกว่านี้ ทำไมเธอถึงอยู่ไกลจังล่ะ' },
  { id: '13', at: 82.90, max: 3.62, who: 'narrator', text: 'ตะวันนิ่งไปครู่หนึ่ง แล้วตอบด้วยเสียงอ่อนโยน' },
  { id: '14', at: 87.87, max: 7.50, who: 'sun', text: 'ถ้าฉันเข้าไปใกล้กว่านี้ ทะเลของเธอจะเดือด แต่ถ้าฉันถอยห่างออกไป เธอจะหนาวจนเป็นน้ำแข็ง' },
  { id: '15', at: 96.42, max: 4.79, who: 'sun', text: 'ฉันเลยอยู่ตรงนี้ ตรงที่พอดีที่สุด... ให้เธออบอุ่นพอดี' },
  { id: '16', at: 102.67, max: 3.25, who: 'earth', text: 'แล้วตอนกลางคืนล่ะ... ทำไมเธอทิ้งฉันไป' },
  { id: '17', at: 106.96, max: 7.85, who: 'sun', text: 'ฉันไม่เคยไปไหนเลยนะ กลางคืนคือตอนที่เธอหันหลังไปพักผ่อน ส่วนอีกฝั่ง ฉันก็ยังส่องแสงให้อยู่' },
  { id: '18', at: 116.27, max: 7.59, who: 'narrator', text: 'โลกน้อยลองหมุนตัวช้าๆ ฝั่งหนึ่งเด็กๆ กำลังหลับฝันดี อีกฝั่งกำลังวิ่งเล่นกลางแดด' },
  { id: '19', at: 124.90, max: 5.79, who: 'narrator', text: 'และยามค่ำคืน ก็ยังมีพระจันทร์ คอยสะท้อนแสงของตะวันมาส่องทางให้' },
  { id: '20', at: 132.24, max: 3.53, who: 'earth', text: 'ที่แท้... เธอก็อยู่ตรงนี้มาตลอดเลยนี่นา' },
  { id: '21', at: 136.82, max: 1.24, who: 'sun', text: 'ตลอดไปเลยจ้ะ' },
  { id: '22', at: 140.01, max: 8.97, who: 'narrator', text: 'ตั้งแต่วันนั้น โลกน้อยก็เต้นรำวนรอบตะวัน ครบหนึ่งรอบคือหนึ่งปี ไม่ใกล้เกินไป ไม่ไกลเกินไป' },
  { id: '23', at: 150.53, max: 5.10, who: 'narrator', text: 'เพราะบางครั้ง การรักใครสักคน ก็คือการอยู่ในระยะที่พอดี' },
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
