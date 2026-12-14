import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { services, money } from '../lib/catalog'

export default function ServiceGrid({ items, detailed }) {
  return <div className="grid">
    {items.map(item => {
      // Нэг зураг доторх 4 багана, 2 мөрөөс зөв эд ангийг сонгоно.
      const i = services.indexOf(item)
      const position = (i % 4) * 100 / 3 + '% ' + Math.floor(i / 4) * 100 + '%'
      return <Link className="service" key={item.id} to={'/book?service=' + item.id}>
        <h3>{item.name}</h3>
        <strong>{money(item.price)}</strong>
        {detailed && <p>{item.detail}</p>}
        <div className="part" style={{ backgroundPosition: position }} />
        <span className="round"><ArrowUpRight /></span>
      </Link>
    })}
  </div>
}
