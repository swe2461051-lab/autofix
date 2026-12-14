import { lazy, Suspense, useEffect, useState, useRef, startTransition } from 'react'
import { Link, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { loadData, loadCatalog, logout, write } from './lib/database'
import Header from './components/Header'
import Home from './pages/Home'
import Services from './pages/Services'

// Том маягт болон админ хуудсыг хэрэгтэй үед нь татна.
const Admin = lazy(() => import('./pages/Admin'))
const Login = lazy(() => import('./pages/Login'))
const Orders = lazy(() => import('./pages/Orders'))
const Catalog = lazy(() => import('./pages/Catalog'))
const Booking = lazy(() => import('./pages/Booking'))
const Cars = lazy(() => import('./pages/Cars'))

export default function App() {
  const [data, setData] = useState(null)
  const [catalog, setCatalog] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const request = useRef(0)

  // Хамгийн сүүлд хүссэн мэдээллийг л дэлгэцэд харуулна.
  async function refresh() {
    const number = ++request.current
    try {
      const next = await loadData()
      if (request.current === number) {
        setData(next)
        setError('')
      }
      return next.user
    } catch (err) {
      if (request.current === number) setError(err.message)
    }
  }

  // Админ төлөв сольсон бол нөгөө хэрэглэгчийн мэдээлэл мөн шинэчлэгдэнэ.
  useEffect(() => {
    refresh()
    window.addEventListener('focus', refresh)
    const timer = setInterval(() => {
      if (!document.hidden && data?.user) refresh()
    }, 30000)
    return () => {
      window.removeEventListener('focus', refresh)
      clearInterval(timer)
    }
  }, [data?.user?.id])

  // Нүүр хуудас нээхэд сэлбэгийн лавлахыг урьдчилж татах шаардлагагүй.
  useEffect(() => {
    window.scrollTo(0, 0)
    if (['/parts', '/admin', '/history', '/progress'].includes(location.pathname)) {
      loadCatalog().then(setCatalog).catch(err => setError(err.message))
    }
  }, [location.pathname, data?.user?.id])
  useEffect(() => {
    const timer = setTimeout(() => setMessage(''), 3200)
    return () => clearTimeout(timer)
  }, [message])

  // Амжилттай хадгалсны дараа жагсаалтыг дахин татна.
  async function change(table, values, remove = false) {
    const id = await write(table, values, remove)
    if (table === 'catalog') setCatalog(await loadCatalog())
    else await refresh()
    setMessage(remove ? 'Амжилттай устгалаа.' : 'Амжилттай хадгаллаа.')
    return id
  }

  async function signOut() {
    try {
      await logout()
      // Гарах үед өмнөх хамгаалалттай хуудасны хаягийг нэвтрэх цонх руу дамжуулахгүй.
      request.current++
      startTransition(() => {
        navigate('/', { replace: true })
        setData({ user: null, cars: [], bookings: [] })
      })
    } catch (err) { setError(err.message) }
  }

  if (!data) return <main className="loading">{error || 'Уншиж байна…'}
    {error && <button onClick={refresh}>Дахин оролдох</button>}</main>
  const { user, cars, bookings } = data
  const shared = { user, cars, bookings, change, catalog }
  const from = location.pathname + location.search
  // Хамгаалалттай хуудас руу орохын өмнө эхний сонголтыг хадгална.
  function secure(page) {
    return user ? page : <Navigate to="/login" state={{ from }} replace />
  }

  return <>
    <Header user={user} signOut={signOut} />
    {error && <div className="warning" role="alert">{error} <button onClick={refresh}>Шинэчлэх</button></div>}
    {message && <div className="toast" role="status">{message}</div>}
    <main>
      <Suspense fallback={<div className="loading">Уншиж байна…</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/parts" element={<Catalog {...shared} />} />
        <Route path="/login" element={user ? <Navigate to={location.state?.from || (user.admin ? '/admin' : '/cars')} replace /> : <Login refresh={refresh} />} />
        <Route path="/cars" element={secure(<Cars {...shared} />)} />
        <Route path="/book" element={secure(<Booking key={location.search} {...shared} />)} />
        <Route path="/progress" element={secure(<Orders {...shared} />)} />
        <Route path="/history" element={secure(<Orders {...shared} history />)} />
        <Route path="/admin" element={secure(user?.admin ? <Admin {...shared} /> : <Navigate to="/" replace />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </main>
    <footer><div className="wrap">
      <span>© AUTO FIX · Улаанбаатар, Монгол</span>
      <span>Сургалтын төсөл · Өдөр бүр 09:00–19:00</span>
      <Link to="/services">Үйлчилгээ ба үнэ</Link>
    </div></footer>
  </>
}
