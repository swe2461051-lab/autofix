import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import OrderList from '../components/OrderList'
import { money, statistics, stages, carName, serviceById } from '../lib/catalog'

export default function Admin({ bookings, cars, ...props }) {
  const [month, setMonth] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  // Тайланг сараар, жагсаалтыг нэмээд төлөв ба хайлтын үгээр шүүнэ.
  const period = bookings.filter(b => b.day.startsWith(month))
  const stats = statistics(period)
  const filtered = period.filter(b => {
    const car = cars.find(c => c.id === b.car_id)
    const info = carName(car) + ' ' + b.phone + ' ' + serviceById(b.service_id).name
    return (!status || b.status === Number(status)) && info.toLowerCase().includes(search.trim().toLowerCase())
  })
  return <section className="wrap page medium">
    <div className="row"><h2>Админ удирдлага</h2><Link className="btn small" to="/book"><Plus />Захиалга нэмэх</Link></div>
    <div className="actions">
      <label>Тайлант сар<input type="month" value={month} onChange={e => setMonth(e.target.value)} /></label>
      <button className="text" onClick={() => setMonth('')}>Бүх сар</button>
    </div>
    <div className="stats">
      <div>Нийт захиалга<strong>{stats.count}</strong></div>
      <div>Дууссан засвар<strong>{stats.completed}</strong></div>
      <div>Орлого<strong>{money(stats.total)}</strong></div>
    </div>
    <div className="fields">
      <input aria-label="Захиалга хайх" type="search" placeholder="Машин, утас, үйлчилгээ…" value={search} onChange={e => setSearch(e.target.value)} />
      <select aria-label="Төлвөөр шүүх" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">Бүх төлөв</option>
        {stages.map((s, i) => <option key={s} value={i}>{s}</option>)}
      </select>
    </div>
    <OrderList {...props} cars={cars} bookings={filtered} />
  </section>
}
