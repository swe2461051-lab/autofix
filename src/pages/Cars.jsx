import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CarFront, Pencil, Plus, Trash2 } from 'lucide-react'
import CarForm from '../components/CarForm'

export default function Cars({ user, cars, change }) {
  const [editing, setEditing] = useState(cars.length ? null : {})
  const [error, setError] = useState('')

  // Санамсаргүй устгал болон захиалгын түүх алдахаас хамгаална.
  async function remove(car) {
    if (!window.confirm(car.plate + ' машиныг устгах уу?')) return
    try {
      setError('')
      await change('cars', { id: car.id }, true)
      setEditing(null)
    } catch (err) { setError(err.message) }
  }

  return <section className="wrap page">
    <div className="row">
      <h2>{user.admin ? 'Бүртгэлтэй машинууд' : 'Миний машин'}</h2>
      <button className="btn small" onClick={() => setEditing({})}><Plus />Машин нэмэх</button>
    </div>
    {editing && <div className="panel"><CarForm key={editing.id || 'new'} car={editing} change={change} close={() => { setEditing(null); setError('') }} /></div>}
    {error && <div className="error" role="alert">{error}</div>}
    {!cars.length && !editing && <p>Бүртгэлтэй машин алга.</p>}
    <div className="carGrid">
      {cars.map(car => <article className="panel car" key={car.id}>
        <CarFront size={38} /><h3>{car.brand} {car.model} · {car.year}</h3>
        <span className="plate">{car.plate}</span>
        <div className="actions">
          <Link className="btn small" to={'/book?car=' + car.id}>Цаг захиалах</Link>
          <button aria-label="Машин засах" onClick={() => setEditing(car)}><Pencil /></button>
          <button aria-label="Машин устгах" onClick={() => remove(car)}><Trash2 /></button>
        </div>
      </article>)}
    </div>
  </section>
}
