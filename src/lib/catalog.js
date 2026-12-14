// Үнэ нь төгрөгөөр илэрхийлсэн сургалтын жишээ. Дараалал нь parts.webp зурагтай таарна.
export const services = [
  { id: 'oil', name: 'Тос солих', price: 45000, detail: 'Хөдөлгүүрийн тос, тосны шүүр солих', tags: 'масло фильтр шүүлтүүр' },
  { id: 'scan', name: 'Оношилгоо', price: 35000, detail: 'Компьютероор алдааны код уншиж, шалтгааныг шалгах', tags: 'check engine гэрэл асах алдаа компьютер' },
  { id: 'brake', name: 'Тоормос засвар', price: 60000, detail: 'Тоормосны диск, наклад, шингэн шалгаж засах', tags: 'тормоз дуугарах чихрах зогсох' },
  { id: 'tire', name: 'Дугуй засвар', price: 20000, detail: 'Дугуй нөхөх, солих, баланс тохируулах', tags: 'хий хагарсан доргих чичрэх салганах' },
  { id: 'suspension', name: 'Явах эд анги', price: 50000, detail: 'Амортизатор, пүрш, тулгуур эд анги шалгах', tags: 'дуугарах тачигнах тэнхлэг доргих донслох' },
  { id: 'battery', name: 'Аккумулятор', price: 25000, detail: 'Зайны цэнэг, генератор, асаалтын систем шалгах', tags: 'асахгүй асах цахилгаан баттерей батарей зай' },
  { id: 'ac', name: 'Агааржуулалт', price: 80000, detail: 'Агааржуулагч шалгах, хөргөлтийн хий цэнэглэх', tags: 'ac эйр кондишн халуун хүйтэн хөргөхгүй паар' },
  { id: 'engine', name: 'Хөдөлгүүр засвар', price: 120000, detail: 'Хөдөлгүүрийн ажиллагаа, хөргөлт, тосны алдагдал шалгах', tags: 'мотор утаа халалт халах асахгүй доголдох хүчгүй' },
]

export const stages = ['Хүлээгдэж буй', 'Баталгаажсан', 'Засварт', 'Дууссан']
export const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18]
export const money = value => value.toLocaleString('en-US') + ' ₮'
export const timeLabel = hour => String(hour).padStart(2, '0') + ':00'
export const serviceById = id => services.find(item => item.id === id)
export const carName = car => car ? car.plate + ' · ' + car.brand + ' ' + car.model : 'Машин олдсонгүй'
export const cleanPlate = plate => plate.toUpperCase().replace(/[\s-]/g, '')

// Хэрэглэгч хаанаас орсон ч Улаанбаатарын өдөр, цагийг ашиглана.
export function ubTime(now = new Date()) {
  const local = new Date(now.getTime() + 8 * 3600000)
  return { day: local.toISOString().slice(0, 10), hour: local.getUTCHours() }
}

export function addDays(day, count) {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

// Өнгөрсөн цаг болон бусдын авсан цагийг санал болгохгүй.
export function freeHours(day, busy, now = ubTime()) {
  if (day < now.day) return []
  return hours.filter(hour => (day > now.day || hour > now.hour) && !busy.includes(hour))
}

// Нэгж үнийг тоо ширхгээр үржүүлээд бүх мөрийн дүнг нэмнэ.
export function partsTotal(parts) {
  return parts.reduce((sum, part) => sum + part.price * part.qty, 0)
}

// Зөвхөн дууссан ажлын хөлс болон сэлбэгийн үнийг орлогод тооцно.
export function statistics(orders) {
  const done = orders.filter(order => order.status === 3)
  const total = done.reduce((sum, order) => sum + order.price + partsTotal(order.parts), 0)
  return { total, count: orders.length, completed: done.length }
}
