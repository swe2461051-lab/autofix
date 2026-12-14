import { useState } from 'react'
import { cleanPlate } from '../lib/catalog'

export default function CarForm({ car = {}, change, close }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // 1234 УБА, 1234-уба зэрэг бичлэгийг 1234УБА болгоно.
  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    values.plate = cleanPlate(values.plate)
    values.brand = values.brand.trim()
    values.model = values.model.trim()
    values.year = Number(values.year)
    if (!/^[0-9]{4}[А-ЯЁӨҮ]{3}$/.test(values.plate)) return setError('4 тоо, 3 кирилл үсэг оруулна уу. Жишээ нь 1234УБА.')
    if (!values.brand || !values.model) return setError('Үйлдвэрлэгч, загварыг оруулна уу.')
    setSaving(true)
    try {
      const id = await change('cars', { id: car.id, ...values })
      close(id)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  return <form onSubmit={submit}>
    <h3>{car.id ? 'Машин засах' : 'Машин бүртгэх'}</h3>
    <div className="fields">
      <label>Улсын дугаар<input name="plate" required defaultValue={car.plate} placeholder="1234УБА" maxLength={12} /></label>
      <label>Үйлдвэрлэсэн он<input name="year" required type="number" min={1900} max={new Date().getFullYear() + 1} defaultValue={car.year} placeholder="2018" /></label>
      <label>Үйлдвэрлэгч<input name="brand" required defaultValue={car.brand} maxLength={40} placeholder="Toyota" /></label>
      <label>Загвар<input name="model" required defaultValue={car.model} maxLength={40} placeholder="Prius 50" /></label>
    </div>
    {error && <div role="alert" className="error">{error}</div>}
    <div className="actions">
      <button className="btn" disabled={saving}>Хадгалах</button>
      <button type="button" className="btn light" onClick={() => close()}>Болих</button>
    </div>
  </form>
}
