import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, Plus } from 'lucide-react'
import CarForm from '../components/CarForm'
import { busyHours } from '../lib/database'
import { addDays, carName, freeHours, hours, money, services, serviceById, stages, timeLabel, ubTime } from '../lib/catalog'

export default function Booking({ user, cars, bookings, change }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const edit = bookings.find(item => item.id === params.get('edit'))
  const now = ubTime()
  const firstDay = now.hour >= 18 ? addDays(now.day, 1) : now.day
  const [carId, setCarId] = useState(edit?.car_id || params.get('car') || cars[0]?.id)
  const [adding, setAdding] = useState(!cars.length)
  const [service, setService] = useState(serviceById(edit?.service_id || params.get('service')) || services[0])
  const [day, setDay] = useState(edit?.day || firstDay)
  const [hour, setHour] = useState(edit?.hour)
  const [available, setAvailable] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [retry, setRetry] = useState(0)
  const selected = cars.find(car => car.id === carId)
  const back = user.admin ? '/admin' : '/progress'

  // Огноо өөрчлөгдөхөд сул цагийг дахин авч хамгийн ойрын цагийг сонгоно.
  useEffect(() => {
    let stopped = false
    setLoading(true)
    setError('')
    busyHours(day, edit?.id).then(busy => {
      if (stopped) return
      const free = freeHours(day, busy)
      if (edit?.day === day && !free.includes(edit.hour)) free.unshift(edit.hour)
      setAvailable(free)
      setHour(previous => free.includes(previous) ? previous : free[0])
    }).catch(err => {
      if (!stopped) { setAvailable([]); setError(err.message) }
    }).finally(() => { if (!stopped) setLoading(false) })
    return () => { stopped = true }
  }, [day, edit?.id, retry])

  // Хэрэглэгчийн оруулсан мэдээллээр захиалга нэмэх эсвэл засах.
  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!selected || !available.includes(hour)) return setError('Машин болон сул цагаа сонгоно уу.')
    setSaving(true)
    try {
      await change('bookings', {
        id: edit?.id, car_id: carId, service_id: service.id, day, hour,
        phone: form.get('phone'), note: form.get('note').trim(), status: Number(form.get('status') || 0),
      })
      navigate(back)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  if (params.has('edit') && (!edit || (!user.admin && edit.status !== 0))) {
    return <section className="wrap page"><p>Энэ захиалгыг засах боломжгүй.</p><Link to={back}>Буцах</Link></section>
  }

  return <section className="wrap page">
    <h2>{edit ? 'Захиалга засах' : 'Цаг захиалах'}</h2>
    <div className="layout">
      <div className="panel">
        {adding ? <CarForm change={change} close={id => {
          if (id) setCarId(id)
          else if (!cars.length) navigate(back)
          setAdding(false)
        }} /> : <form id="booking" onSubmit={submit}>
          <div className="row">
            <b>Машин</b>
            <button type="button" className="more" onClick={() => setAdding(true)}><Plus />Машин нэмэх</button>
          </div>
          <select aria-label="Машин" value={carId || ''} required onChange={e => setCarId(e.target.value)}>
            <option value="">Машинаа сонгоно уу</option>
            {cars.map(car => <option key={car.id} value={car.id}>{carName(car)}</option>)}
          </select>
          <label>Үйлчилгээ<select value={service.id} onChange={e => setService(serviceById(e.target.value))}>
            {services.map(s => <option key={s.id} value={s.id}>{s.name} · {money(s.price)}</option>)}
          </select></label>
          <label>Огноо<input type="date" value={day} required min={edit && edit.day < now.day ? edit.day : now.day} onChange={e => setDay(e.target.value)} /></label>
          <b>Сул цаг · Улаанбаатар</b>
          <div className="hours">
            {hours.map(h => <button type="button" key={h} disabled={loading || !available.includes(h)}
              aria-pressed={hour === h} onClick={() => setHour(h)}>{timeLabel(h)}</button>)}
          </div>
          {!loading && !available.length && day && <button type="button" className="more" onClick={() => setDay(addDays(day, 1))}>Сул цаг алга. Дараагийн өдөр үзэх →</button>}
          <label>Утасны дугаар<input required type="tel" name="phone" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} defaultValue={edit?.phone} placeholder="8 оронтой дугаар" /></label>
          <label>Тайлбар (заавал биш)<textarea name="note" maxLength={500} defaultValue={edit?.note} placeholder="Илэрч буй шинж тэмдэг…" /></label>
          {user.admin && <label>Захиалгын төлөв<select name="status" defaultValue={edit?.status || 0}>
            {stages.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select></label>}
        </form>}
      </div>
      <aside className="panel summary">
        <h3>Захиалгын мэдээлэл</h3>
        <p>{selected ? carName(selected) : 'Машин сонгоогүй'}</p>
        <b>{service.name}</b>
        <p>{service.detail}</p>
        <div className="plain"><CalendarDays />{day} · {loading || !hour ? '—' : timeLabel(hour)}</div>
        <div className="row"><b>Ажлын хөлс</b><strong>{money(edit?.service_id === service.id ? edit.price : service.price)}</strong></div>
        <small>Сэлбэгийн үнэ тусдаа. <Link className="text" to="/parts" target="_blank">Лавлах үнэ ↗</Link></small>
        {error && <div className="error" role="alert">{error} <button onClick={() => setRetry(retry + 1)}>Шинэчлэх</button></div>}
        <button className="btn" form="booking" disabled={saving || adding || !selected || loading || !available.includes(hour)}>{edit ? 'Өөрчлөлт хадгалах' : 'Захиалга илгээх'}</button>
        {edit && <Link className="text" to={back}>Болих</Link>}
      </aside>
    </div>
  </section>
}
