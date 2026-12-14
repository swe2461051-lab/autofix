import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, CalendarDays } from 'lucide-react'
import { carName, stages, serviceById, timeLabel, money, partsTotal } from '../lib/catalog'
import Parts from './Parts'

export default function OrderList({ cars, bookings, change, user, history, catalog }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Явцын жагсаалтад ойрын цагийг, түүхэд сүүлийн засварыг түрүүлж харуулна.
  const sorted = [...bookings].sort((a, b) => a.day.localeCompare(b.day) || a.hour - b.hour)
  if (history) sorted.reverse()

  async function update(order, status) {
    const remove = status === undefined
    if (remove && !window.confirm(order.day + ' өдрийн захиалгыг устгах уу?')) return
    setError('')
    setBusy(true)
    try {
      await change('bookings', { id: order.id, status }, remove)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return <div className="orders">
    {error && <div className="error" role="alert">{error}</div>}
    {!sorted.length && <div className="panel empty">Захиалга олдсонгүй.</div>}
    {sorted.map(order => <article className="panel" key={order.id}>
      <div className="row"><h3>{serviceById(order.service_id).name}</h3><strong>Нийт {money(order.price + partsTotal(order.parts))}</strong></div>
      <p>{carName(cars.find(c => c.id === order.car_id))} · {order.phone}</p>
      <div className="plain"><CalendarDays />{order.day} · {timeLabel(order.hour)}</div>
      {order.note && <p>{order.note}</p>}
      <Parts order={order} admin={user.admin} change={change} catalog={catalog} />
      <ol className="steps">{stages.map((s, i) => <li key={s} aria-current={order.status === i ? 'step' : undefined}
        className={i <= order.status ? 'done' : ''}>{s}</li>)}</ol>
      <div className="actions">
        {user.admin && <select aria-label="Төлөв өөрчлөх" disabled={busy} value={order.status} onChange={e => update(order, Number(e.target.value))}>
          {stages.map((s, i) => <option value={i} key={s}>{s}</option>)}
        </select>}
        {(user.admin || order.status === 0) && <>
          <Link className="btn light small" to={'/book?edit=' + order.id}><Pencil />Засах</Link>
          <button className="danger" disabled={busy} onClick={() => update(order)}><Trash2 />Устгах</button>
        </>}
        {history && <Link className="more" to={'/book?service=' + order.service_id + '&car=' + order.car_id}>Дахин захиалах →</Link>}
      </div>
    </article>)}
  </div>
}
