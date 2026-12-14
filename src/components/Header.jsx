import { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { UserRound, Menu, X, CalendarDays, LogOut } from 'lucide-react'

const links = [['/', 'Нүүр'], ['/services', 'Үйлчилгээ'], ['/parts', 'Сэлбэг'], ['/cars', 'Миний машин'], ['/progress', 'Засварын явц'], ['/history', 'Түүх']]

export default function Header({ user, signOut }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  // Шинэ холбоос сонгоход утасны цэсийг хаана.
  function close() { setOpen(false) }
  return <header>
    <div className="wrap bar">
      <Link to="/" className="logo" onClick={close} aria-label="AUTO FIX нүүр">
        <img src="./logo.svg" alt="" />AUTO<span>FIX</span>
      </Link>
      <nav className={open ? 'open' : ''} onClick={close}>
        {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        {user?.admin && <NavLink to="/admin">Админ</NavLink>}
        {user && <button className="mobile" onClick={signOut}><LogOut />Гарах</button>}
      </nav>
      <div className="account">
        {user ? <button className="plain desktop" onClick={signOut} title={user.name + ' · Гарах'}><LogOut />Гарах</button> :
          <Link to="/login" state={location.state} className="plain" onClick={close}><UserRound />Нэвтрэх</Link>}
        <Link to="/book" className="btn small" onClick={close}><CalendarDays />Цаг захиалах</Link>
        <button className="mobile" aria-expanded={open} aria-label="Цэс" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>
}
