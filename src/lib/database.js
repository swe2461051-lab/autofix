import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
// Vite-ийн орчны хувьсагчаас зөвхөн нийтэд нээлттэй түлхүүр уншина.
const db = url && key?.startsWith('sb_publishable_') ? createClient(url, key) : null

// Серверийн түгээмэл алдааг ойлгомжтой харуулна.
function result({ data, error }) {
  if (!error) return data
  const messages = {
    '23505': 'Улсын дугаар, захиалгын цаг эсвэл сэлбэгийн нэр давхцаж байна.',
    '23503': 'Холбоотой бүртгэл байна. Машин болон захиалгаа шалгана уу.',
    '42501': 'Энэ үйлдлийг хийх эрхгүй. Мэдээллээ шинэчилнэ үү.',
    '23514': 'Оруулсан утга, огноо болон цагаа шалгана уу.',
    invalid_credentials: 'Имэйл эсвэл нууц үг буруу байна.',
    email_not_confirmed: 'Имэйлээр очсон холбоосыг баталгаажуулна уу.',
    user_already_exists: 'Энэ имэйл бүртгэлтэй байна.',
    weak_password: 'Илүү найдвартай нууц үг сонгоно уу.',
    over_email_send_rate_limit: 'Түр хүлээгээд дахин оролдоно уу.',
  }
  throw Error(messages[error.code] || 'Хүсэлт амжилтгүй. Сүлжээ болон Supabase тохиргоогоо шалгана уу.')
}

// Бүртгэл үүсгэхэд имэйл баталгаажуулах шаардлагатай эсэхийг буцаана.
export async function login(fields) {
  const { name, email, password } = fields
  if (name) {
    const options = { data: { name }, emailRedirectTo: location.origin + location.pathname }
    const data = result(await db.auth.signUp({ email, password, options }))
    return !data.session
  }
  result(await db.auth.signInWithPassword({ email, password }))
}

export async function logout() {
  result(await db.auth.signOut({ scope: 'local' }))
}

// Серверийн RLS дүрэм хэрэглэгч бүрийн харж болох мөрийг шүүнэ.
export async function loadData() {
  if (!db) throw Error('README.md зааврын дагуу .env.local файлд Supabase тохиргоогоо оруулна уу.')
  const { session } = result(await db.auth.getSession())
  if (!session) return { user: null, cars: [], bookings: [] }
  const { id, email, user_metadata } = session.user
  const admin = result(await db.rpc('is_admin'))
  const cars = result(await db.from('cars').select('*').order('plate'))
  const bookings = result(await db.from('bookings').select('*').order('day'))
  return { user: { id, name: user_metadata.name || email, admin }, cars, bookings }
}

// Сул цаг шалгахад бусдын нэр, утас, улсын дугаар татахгүй.
export async function busyHours(day, except) {
  return result(await db.rpc('busy_hours', { chosen_day: day, except_id: except || null }))
}

// Зочин ч сэлбэгийн лавлах унших эрхтэй.
export async function loadCatalog() {
  return result(await db.from('catalog').select('*').order('name'))
}

// Хүснэгтүүдэд ижил CRUD үйлдэл ашиглана. Өөрчлөгдсөн нэг мөрийг заавал шалгана.
export async function write(table, row, remove = false) {
  const { id, ...values } = row
  const query = db.from(table)
  let change
  if (remove) change = query.delete().eq('id', id)
  else if (id) change = query.update(values).eq('id', id)
  else change = query.insert(values)
  return result(await change.select('id').single()).id
}
