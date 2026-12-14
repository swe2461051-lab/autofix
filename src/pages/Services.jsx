import { useState } from 'react'
import { Search } from 'lucide-react'
import ServiceGrid from '../components/ServiceGrid'
import { services } from '../lib/catalog'

export default function Services() {
  const [query, setQuery] = useState('')
  // Нэрээс гадна жолоочийн бичсэн шинж тэмдгийн түлхүүр үгээр хайна.
  const words = query.toLowerCase().trim().split(/\s+/)
  const items = services.filter(s => words.every(word =>
    [s.name, s.detail, s.tags].join(' ').toLowerCase().includes(word)))
  return <section className="wrap page">
    <h2>Үйлчилгээ ба үнэ</h2>
    <p>Үйлчилгээ сонгож цаг захиална уу. Сэлбэгийн үнэ тусдаа.</p>
    <label className="search"><Search /><input type="search" aria-label="Үйлчилгээ хайх" placeholder="Жишээ нь тос, асахгүй, дугуй…" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <ServiceGrid items={items} detailed />
    {!items.length && <p>Үйлчилгээ олдсонгүй. Өөр үгээр хайж үзээрэй.</p>}
  </section>
}
