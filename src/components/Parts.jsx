import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { money, partsTotal } from '../lib/catalog'

export default function Parts({ order, admin, change, catalog }) {
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const items = draft || order.parts

  // Лавлахаас нэр, үнийг хуулж аваад тухайн захиалгад тохируулж болно.
  function pick(id) {
    const { name, price } = catalog.find(item => item.id === id)
    const filled = items.filter(item => item.name || item.price)
    setDraft([...filled, { name, price, qty: 1 }])
  }

  // Сонгосон мөрийн зөвхөн өөрчилсөн талбарыг шинэчилнэ.
  function update(index, field, value) {
    setDraft(items.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  // Засварыг бүхэлд нь хадгалах хүртэл хэрэглэгч хуучин задаргаагаа харна.
  async function save(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const parts = draft.map(p => ({ name: p.name.trim(), qty: Number(p.qty), price: Number(p.price) }))
      if (parts.some(p => !p.name)) throw Error('Сэлбэгийн нэрийг оруулна уу.')
      await change('bookings', { id: order.id, parts })
      setDraft(null)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  return <div className="invoice">
    {draft ? <form onSubmit={save}>
      <select aria-label="Сэлбэг сонгох" value="" disabled={items.length >= 30} onChange={e => pick(e.target.value)}>
        <option value="" disabled>Лавлахаас сэлбэг сонгох</option>
        {catalog.map(part => <option key={part.id} value={part.id}>{part.name} · {money(part.price)}</option>)}
      </select>
      {items.map((part, index) => <div className="partRow" key={index}>
        <label>Сэлбэгийн нэр<input required maxLength={80} value={part.name} onChange={e => update(index, 'name', e.target.value)} /></label>
        <label>Тоо<input type="number" min="1" max="999" required value={part.qty} onChange={e => update(index, 'qty', e.target.value)} /></label>
        <label>Нэгж үнэ (₮)<input type="number" min="1" max="999999999" required value={part.price} onChange={e => update(index, 'price', e.target.value)} /></label>
        <button type="button" aria-label="Сэлбэг хасах" onClick={() => setDraft(items.filter((_, i) => i !== index))}><X /></button>
      </div>)}
      <button type="button" className="more" disabled={items.length >= 30} onClick={() => setDraft([...items, { name: '', qty: 1, price: '' }])}><Plus />Мөр нэмэх</button>
      <b>Нийт төлбөр {money(order.price + partsTotal(items))}</b>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="actions"><button disabled={saving} className="btn small">Сэлбэг хадгалах</button>
        <button type="button" onClick={() => setDraft(null)}>Болих</button></div>
    </form> : <>
      <div className="row"><span>Ажлын хөлс</span><b>{money(order.price)}</b></div>
      {items.map((part, i) => <div className="row" key={i}><span>{part.name} · {part.qty} × {money(part.price)}</span><b>{money(part.qty * part.price)}</b></div>)}
      <div className="row"><span>Сэлбэгийн дүн</span><b>{money(partsTotal(items))}</b></div>
      {admin && <button className="text" onClick={() => setDraft(items.length ? items : [{ name: '', qty: 1, price: '' }])}>
        {items.length ? 'Сэлбэг засах' : '+ Сэлбэг нэмэх'}</button>}
    </>}
  </div>
}
