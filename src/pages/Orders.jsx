import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import OrderList from '../components/OrderList'

export default function Orders({ history, bookings, ...props }) {
  // Төлөв 3 бол ажил дууссан тул түүх рүү автоматаар шилжинэ.
  const items = bookings.filter(b => history ? b.status === 3 : b.status !== 3)
  return <section className="wrap page medium">
    <div className="row"><h2>{history ? 'Засварын түүх' : 'Засварын явц'}</h2>
      <Link to="/book" className="btn small"><Plus />Цаг захиалах</Link>
    </div>
    <OrderList {...props} history={history} bookings={items} />
  </section>
}
