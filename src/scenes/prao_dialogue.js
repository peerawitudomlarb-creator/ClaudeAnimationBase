// Prao: the voice script. One source for the voice generator (tools/voices.mjs), the mixer (tools/mix.mjs)
// and the lip-flap in the picture (prao.js reads TALK_SPANS, which tools/mix.mjs rewrites with real clip lengths).
//   at  = when the line starts in the 180 s film (seconds)
//   max = the most room the line has before the next thing happens (the mixer speeds a longer clip up a little, max 15%)
//   who = narrator | prao | snail | leader | friend
const STORY_SHOTS = [   // [video time, story time] at every shot cut: the 60 s animation stretched to 180 s
  [0, 0], [14, 5], [30, 10], [44, 15], [62, 20], [76, 25], [90, 29], [110, 34], [122, 38], [138, 43], [150, 47], [164, 51.5], [172, 55.5], [180, 60],
];

const DIALOGUE = [
  // 1 · the valley at dusk
  { id: '01', at: 1.5, max: 7.5, who: 'narrator', text: 'ในหุบเขาเงียบสงบข้างลำธารใส มีฝูงหิ่งห้อยอาศัยอยู่ใต้ร่มเงาของต้นเฟิร์นใหญ่' },
  { id: '02', at: 10.2, max: 3.5, who: 'leader', text: 'อ้า... ได้เวลาแล้ว!' },
  // 2 · the swarm flies up
  { id: '03', at: 14.3, max: 2.8, who: 'leader', text: 'ทุกคน! บินขึ้นไปเลย!' },
  { id: '04', at: 17.4, max: 1.4, who: 'friend', text: 'เย้!' },
  { id: '05', at: 19.2, max: 10.3, who: 'narrator', text: 'ทุกย่ำค่ำ เมื่อดวงอาทิตย์ลับขอบฟ้า เหล่าหิ่งห้อยจะพากันโบยบินขึ้นสู่ยอดไม้ เปล่งแสงราวกับดวงดาวที่ร่วงหล่นลงมาเต้นรำ' },
  // 3 · Prao, alone
  { id: '06', at: 30.6, max: 6.0, who: 'narrator', text: 'แต่มีหิ่งห้อยตัวน้อยชื่อว่า พราว ที่ไม่เคยยอมบินออกไปพร้อมเพื่อนๆ เลย' },
  { id: '07', at: 37.0, max: 2.6, who: 'friend', text: 'พราว! มาบินด้วยกันสิ!' },
  { id: '08', at: 40.0, max: 3.7, who: 'prao', text: 'ไม่... ไม่เป็นไร ฉันอยู่ตรงนี้ดีกว่า' },
  // 4 · the moon, and the leaf
  { id: '09', at: 44.4, max: 4.4, who: 'narrator', text: 'พราวเฝ้ามองพระจันทร์ดวงโตด้วยความน้อยเนื้อต่ำใจ' },
  { id: '10', at: 49.0, max: 4.6, who: 'prao', text: 'ดูสิ... แสงของฉันเล็กนิดเดียว สู้พระจันทร์ไม่ได้เลย' },
  { id: '11', at: 53.9, max: 3.4, who: 'prao', text: 'ถ้าบินออกไป ใครๆ ก็คงหัวเราะเยาะ' },
  { id: '12', at: 57.5, max: 4.3, who: 'narrator', text: 'เขาจึงซ่อนตัวอยู่ใต้ใบไม้ และปิดไฟให้มืดสนิททุกค่ำคืน' },
  // 5 · the night of fog
  { id: '13', at: 63.0, max: 6.2, who: 'narrator', text: 'จนกระทั่งคืนหนึ่ง เมฆก้อนใหญ่เคลื่อนมาบดบังแสงจันทร์ และหมอกก็ลงหนาจัด' },
  { id: '14', at: 69.5, max: 3.8, who: 'narrator', text: 'หิ่งห้อยตัวอื่นๆ ต่างพากันหลบอยู่ในโพรงไม้สูง' },
  { id: '15', at: 73.5, max: 2.3, who: 'prao', text: 'บรึ๋ย... มืดจัง' },
  // 6 · a sob
  { id: '16', at: 76.2, max: 2.0, who: 'snail', text: 'ฮึก... ฮือ...' },
  { id: '17', at: 78.4, max: 4.3, who: 'narrator', text: 'ทันใดนั้น พราวก็ได้ยินเสียงสะอื้นเบาๆ ดังมาจากโคนรากไม้' },
  { id: '18', at: 83.0, max: 6.6, who: 'narrator', text: 'เมื่อชะโงกหน้าออกไปดู ก็พบเจ้าหอยทากน้อยขดตัวสั่นเทาอยู่ข้างก้อนหิน' },
  // 7 · "what's wrong?"
  { id: '19', at: 94.3, max: 3.0, who: 'prao', text: 'เป็นอะไรไปหรือ เจ้าหอยทาก' },
  { id: '20', at: 97.6, max: 5.4, who: 'snail', text: 'ฉันหลงทางน่ะ... หมอกลงหนาจนมองไม่เห็นทางกลับบ้านเลย' },
  { id: '21', at: 103.4, max: 5.6, who: 'snail', text: 'แถวนี้มีแต่รากไม้กับแอ่งน้ำ... ฮือ...' },
  // 8 · no moon
  { id: '22', at: 110.4, max: 4.6, who: 'narrator', text: 'พราวเงยหน้ามองฟ้า ไม่มีทั้งแสงดาวและแสงจันทร์' },
  { id: '23', at: 115.6, max: 3.4, who: 'prao', text: 'ไม่มีใครอีกแล้ว... เหลือแค่ฉัน' },
  { id: '24', at: 119.4, max: 2.4, who: 'prao', text: 'ต้องเป็นฉันเอง' },
  // 9 · the light
  { id: '25', at: 122.8, max: 5.6, who: 'narrator', text: 'หิ่งห้อยตัวน้อยสูดลมหายใจลึก รวบรวมความกล้าทั้งหมดที่มี' },
  { id: '26', at: 128.8, max: 4.8, who: 'narrator', text: 'แล้วปล่อยแสงสีทองอุ่นๆ ออกมาจากปลายหาง... วูบ!' },
  { id: '27', at: 133.9, max: 2.4, who: 'prao', text: 'นี่... แสงของฉันเหรอ' },
  { id: '28', at: 136.4, max: 1.5, who: 'snail', text: 'สว่างจัง...' },
  // 10 · the moss path
  { id: '29', at: 138.5, max: 7.2, who: 'narrator', text: 'แสงนั้นไม่ได้สว่างพอจะส่องถึงยอดไม้ แต่สว่างพอจะเผยให้เห็นทางเดินบนแผ่นมอสส์สีเขียว' },
  { id: '30', at: 146.0, max: 3.6, who: 'snail', text: 'เห็นทางแล้ว!' },
  // 11 · follow me
  { id: '31', at: 150.2, max: 3.4, who: 'prao', text: 'ตามฉันมาสิ ฉันจะนำทางให้เอง' },
  { id: '32', at: 153.9, max: 5.6, who: 'narrator', text: 'แสงเล็กๆ ของพราวส่องให้เห็นทีละก้าว พาหลบแอ่งน้ำและกิ่งไม้หนาม' },
  { id: '33', at: 159.8, max: 3.9, who: 'prao', text: 'ระวังหนามนะ ก้มลงหน่อย' },
  // 12 · home
  { id: '34', at: 164.6, max: 5.3, who: 'snail', text: 'ถึงบ้านแล้ว! ขอบคุณมากนะพราว แสงของเธออบอุ่นที่สุดเลย' },
  { id: '35', at: 170.1, max: 1.8, who: 'prao', text: 'ยินดีจ้ะ' },
  // 13 · back on the fern
  { id: '36', at: 172.6, max: 6.6, who: 'narrator', text: 'พราวเพิ่งเข้าใจว่า แสงที่ดูเล็กน้อย อาจเป็นความหวังที่ยิ่งใหญ่ สำหรับใครบางคน' },
];

// When each character's mouth moves. tools/mix.mjs overwrites src/scenes/prao_talk.js with the real clip lengths;
// until then the slots above are used.
const TALK_DEFAULT = DIALOGUE.filter(d => d.who !== 'narrator').map(d => [d.who, d.at, d.at + d.max * .85]);

if (typeof module !== 'undefined') module.exports = { DIALOGUE, STORY_SHOTS };
