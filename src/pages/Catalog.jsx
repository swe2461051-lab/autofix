import { useState } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { money } from '../lib/catalog'

const sources = {
  AUTODER: 'https://autoder.mn/shop/',
  GoCars: 'https://gocars.mn/marketplace/shops/92bbcb4e-aefc-493f-a5d1-ba1a19e371f8',
}

export default function Catalog({ user, catalog, change }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const items = catalog.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase()))

  // Лавлахаас хассан ч өмнөх нэхэмжлэл дээрх үнэ, нэрийг өөрчлөхгүй.
  async function update(row, remove = false) {
    if (remove && !window.confirm(row.name + ' сэлбэгийг жагсаалтаас хасах уу?')) return
    setError('')
    setSaving(true)
    try {
      await change('catalog', row, remove)
      setEditing(null)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    update({ id: editing.id, name: fields.get('name').trim(), price: Number(fields.get('price')) })
  }

  return <section className="wrap page medium">
    <div className="row">
      <h2>Сэлбэг, материал</h2>
      {user?.admin && <button disabled={saving} className="btn small" onClick={() => setEditing({})}><Plus />Сэлбэг нэмэх</button>}
    </div>
    <p>Монголын дэлгүүрүүдийн жишээ үнэ. Худалдан авахаас өмнө тухайн машины загварт тохирох эсэх, үнэ, үлдэгдлийг дэлгүүрээс лавлаарай.</p>
    {editing && user?.admin && <form className="panel" key={editing.id || 'new'} onSubmit={submit}>
      <div className="fields">
        <label>Сэлбэгийн нэр<input required name="name" maxLength={80} defaultValue={editing.name} /></label>
        <label>Нэгж үнэ (₮)<input required type="number" name="price" min="1" max="999999999" defaultValue={editing.price} /></label>
      </div>
      <div className="actions"><button className="btn small" disabled={saving}>Хадгалах</button><button type="button" onClick={() => setEditing(null)}>Болих</button></div>
    </form>}
    {error && <div role="alert" className="error">{error}</div>}
    <input type="search" className="search" aria-label="Сэлбэг хайх" placeholder="Сэлбэг, машины загвар, кодоор хайх…" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="panel">
      {!items.length && 'Сэлбэг олдсонгүй.'}
      {items.map(item => <div className="catalogRow row" key={item.id}>
        <div><b>{item.name}</b>
          {item.source && <small>Шалгасан өдөр {item.checked} · <a href={sources[item.source]} target="_blank" rel="noreferrer">{item.source} ↗</a></small>}
        </div>
        <div className="actions">
          <strong>{money(item.price)}</strong>
          {user?.admin && <>
            <button disabled={saving} aria-label="Сэлбэг засах" onClick={() => { setEditing(item); window.scrollTo(0, 0) }}><Pencil /></button>
            <button disabled={saving} aria-label="Сэлбэг устгах" onClick={() => update({ id: item.id, name: item.name }, true)}><Trash2 /></button>
          </>}
        </div>
      </div>)}
    </div>
  </section>
}
