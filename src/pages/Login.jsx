import { useState } from 'react'
import { login } from '../lib/database'

export default function Login({ refresh }) {
  const [signup, setSignup] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [checkEmail, setCheckEmail] = useState(false)

  // Нэвтрэх болон бүртгүүлэх маягт ижил талбарууд ашигладаг.
  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget))
      values.email = values.email.trim().toLowerCase()
      if (signup && !values.name.trim()) throw Error('Нэрээ оруулна уу.')
      const confirm = await login(values)
      if (confirm) {
        setCheckEmail(true)
        setSignup(false)
      } else await refresh()
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return <section className="auth">
    <div className="panel narrow">
      <h2>{signup ? 'Бүртгүүлэх' : 'Нэвтрэх'}</h2>
      {checkEmail && <p role="status">Имэйлээр очсон холбоосыг энэ хөтөч дээр нээгээд нэвтэрнэ үү.</p>}
      <p>Сургалтын төсөл тул туршилтын мэдээлэл ашиглана уу.</p>
      <form onSubmit={submit}>
        {signup && <label>Нэр<input required name="name" maxLength={50} autoComplete="name" /></label>}
        <label>Имэйл<input required type="email" name="email" autoComplete="email" placeholder="name@example.com" /></label>
        <label>Нууц үг<input required type="password" name="password" minLength={8} placeholder="8-аас доошгүй тэмдэгт" autoComplete={signup ? 'new-password' : 'current-password'} /></label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="btn" disabled={busy}>{signup ? 'Бүртгэл үүсгэх' : 'Нэвтрэх'}</button>
      </form>
      <button className="text" onClick={() => { setSignup(!signup); setError(''); setCheckEmail(false) }}>
        {signup ? 'Бүртгэлтэй бол нэвтрэх' : 'Шинээр бүртгүүлэх'}
      </button>
    </div>
  </section>
}
