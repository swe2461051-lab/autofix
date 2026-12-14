import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ArrowRight, ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react'
import ServiceGrid from '../components/ServiceGrid'
import { services } from '../lib/catalog'

const slides = [
  { image: 'steppe', title: 'Авто засвар,', accent: 'үйлчилгээ', text: 'Машиндаа хэрэгтэй үйлчилгээгээ сонгож, цаг захиалаад засварын явцыг онлайнаар хянаарай.' },
  { image: 'garage', title: 'Компьютер', accent: 'оношилгоо', text: 'Хянах самбарт анхааруулах гэрэл ассан уу? Оношилгооны цаг авч, шалтгааныг нь тодруулаарай.' },
]

export default function Home() {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  // Сүүлчийн зургаас дахин эхний зураг руу шилжинэ.
  function move(step) { setIndex((index + step + slides.length) % slides.length) }

  return <>
    <section className={'hero ' + slide.image}>
      <div className="wrap heroInner">
        <div className="intro" aria-live="polite">
          <div className="kicker"><i className="pattern" /> Улаанбаатар · Монгол</div>
          <h1>{slide.title}<br /><em>{slide.accent}</em></h1>
          <p>{slide.text}</p>
          <div className="actions">
            <Link className="btn" to={index ? '/book?service=scan' : '/book'}><CalendarDays />Цаг захиалах</Link>
            <Link className="btn glass" to="/progress"><ClipboardList />Засварын явц</Link>
          </div>
        </div>
        <div className="slider">
          <button aria-label="Өмнөх зураг" onClick={() => move(-1)}><ChevronLeft /></button>
          <button aria-label="Дараах зураг" onClick={() => move(1)}><ChevronRight /></button>
          <b>0{index + 1}</b><span className="line"><i style={{ left: index * 50 + '%' }} /></span>02
        </div>
      </div>
    </section>
    <section className="wrap featured">
      <div className="row"><h2>Манай үйлчилгээ</h2>
        <Link className="more" to="/services">Бүх үйлчилгээ <ArrowRight /></Link>
      </div>
      <ServiceGrid items={services.slice(0, 4)} />
    </section>
  </>
}
