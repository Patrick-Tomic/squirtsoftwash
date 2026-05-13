import { useState, useRef, useEffect } from 'react'
import emailjs from '@emailjs/browser'
import './App.css'

const SERVICES = [
  { icon: '🏠', title: 'House Washing', desc: 'Low-pressure soft wash method safely removes dirt, mold, and algae from siding without damaging surfaces.' },
  { icon: '🪟', title: 'Exterior Window Washing', desc: 'Professional cleaning that removes grime and water spots for clear, streak-free results.' },
  { icon: '🛣️', title: 'Driveway & Sidewalk Cleaning', desc: 'High-pressure washing that restores concrete surfaces to like-new condition.' },
  { icon: '🍂', title: 'Gutter Cleaning', desc: 'Complete debris removal from gutters and downspouts to ensure proper water flow and prevent damage.' },
  { icon: '🏚️', title: 'Roof Cleaning', desc: 'Gentle soft wash technique removes algae, moss, and staining without voiding your roof warranty.' },
]

const REWARDS = [
  '15% off your very first service',
  '5–10% off every season for active members',
  'Exclusive member-only discounts',
  'Monthly newsletter with tips & deals',
  '$20–$50 referral rewards per qualified referral',
  'Coming soon: merchandise discount codes',
]

const EJS_SERVICE  = 'YOUR_SERVICE_ID'
const EJS_TEMPLATE = 'YOUR_TEMPLATE_ID'
const EJS_KEY      = 'YOUR_PUBLIC_KEY'

const GALLERY = [
  '/images/gallery/1.jpg',
  '/images/gallery/2.jpg',
  '/images/gallery/3.jpg',
  '/images/gallery/4.jpg',
]

// ── Scroll reveal ──────────────────────────────────────────────────
function RevealOnScroll({ children, delay = 0, className = '' }) {
  const ref = useRef()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold: 0.12 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'reveal-in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

// ── Animated counter ───────────────────────────────────────────────
function AnimatedCounter({ to, suffix = '', duration = 1600 }) {
  const ref = useRef()
  const [val, setVal] = useState(0)
  const [started, setStarted] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect() } },
      { threshold: 0.5 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  useEffect(() => {
    if (!started) return
    let frame
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setVal(Math.round(eased * to))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [started, to, duration])
  return <span ref={ref}>{val}{suffix}</span>
}

// ── Wave divider ───────────────────────────────────────────────────
function Wave({ fill }) {
  return (
    <div className="wave-wrap" style={{ background: fill }}>
      <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="wave-svg">
        <path d="M0,35 C360,70 1080,0 1440,35 L1440,70 L0,70 Z" fill="var(--above)" />
      </svg>
    </div>
  )
}

// ── Photo Gallery / Lightbox ───────────────────────────────────────
function PhotoGallery() {
  const [active, setActive] = useState(null)

  const open  = (i) => setActive(i)
  const close = () => setActive(null)
  const prev  = () => setActive(i => (i - 1 + GALLERY.length) % GALLERY.length)
  const next  = () => setActive(i => (i + 1) % GALLERY.length)

  useEffect(() => {
    if (active === null) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape')     close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  return (
    <section className="photo-gallery" id="work">
      <div className="container">
        <RevealOnScroll>
          <p className="section-label">Our Work</p>
          <h2 className="section-title">See the Difference</h2>
          <p className="section-sub">Click any photo to view it full screen.</p>
        </RevealOnScroll>
        <div className="pg-grid">
          {GALLERY.map((src, i) => (
            <RevealOnScroll key={src} delay={i * 80}>
              <button className="pg-thumb" onClick={() => open(i)}>
                <img src={src} alt={`Project ${i + 1}`} />
                <div className="pg-overlay">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
                    <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                  </svg>
                </div>
              </button>
            </RevealOnScroll>
          ))}
        </div>
      </div>

      {active !== null && (
        <div className="lb-backdrop" onClick={close}>
          <button className="lb-close" onClick={close} aria-label="Close">✕</button>

          <button className="lb-arrow lb-prev" onClick={e => { e.stopPropagation(); prev() }} aria-label="Previous">
            <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
            </svg>
          </button>

          <img
            src={GALLERY[active]}
            alt={`Project ${active + 1}`}
            className="lb-img"
            onClick={e => e.stopPropagation()}
          />

          <button className="lb-arrow lb-next" onClick={e => { e.stopPropagation(); next() }} aria-label="Next">
            <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
          </button>

          <div className="lb-dots">
            {GALLERY.map((_, i) => (
              <button
                key={i}
                className={`lb-dot ${i === active ? 'lb-dot-active' : ''}`}
                onClick={e => { e.stopPropagation(); setActive(i) }}
                aria-label={`Photo ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

// ── Components ─────────────────────────────────────────────────────
function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-logo">
          <img src="/images/logo.png" alt="Squirts Soft Wash" className="nav-logo-img" />
        </div>
        <button className="hamburger" onClick={() => setOpen(o => !o)} aria-label="Menu">
          <span /><span /><span />
        </button>
        <ul className={`nav-links${open ? ' open' : ''}`}>
          <li><a href="#services"  onClick={() => setOpen(false)}>Services</a></li>
          <li><a href="#work"      onClick={() => setOpen(false)}>Our Work</a></li>
          <li><a href="#rewards"   onClick={() => setOpen(false)}>Rewards</a></li>
          <li><a href="#contact"   onClick={() => setOpen(false)}>Contact</a></li>
          <li><a href="#contact" className="nav-cta" onClick={() => setOpen(false)}>Get a Quote</a></li>
        </ul>
      </div>
    </nav>
  )
}

function RotatingImage({ srcs, className }) {
  const [idx, setIdx] = useState(0)
  const [fading, setFading] = useState(false)
  useEffect(() => {
    const iv = setInterval(() => {
      setFading(true)
      setTimeout(() => { setIdx(i => (i + 1) % srcs.length); setFading(false) }, 500)
    }, 5000)
    return () => clearInterval(iv)
  }, [])
  return (
    <img
      src={srcs[idx]}
      alt=""
      className={className}
      style={{ opacity: fading ? 0 : 1, transition: 'opacity 0.5s ease-in-out' }}
    />
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="container">
        <div className="hero-inner">
          <div className="hero-text">
            <p className="hero-eyebrow">Southern Minnesota</p>
            <h1>Clean Homes.<br /><span>Proud Results.</span></h1>
            <p className="hero-sub">
              Locally owned soft wash &amp; pressure washing delivering
              safe methods, quality results, and hassle-free service.
            </p>
            <div className="hero-btns">
              <a href="#contact" className="btn btn-white">Get a Free Quote</a>
              <a href="#services" className="btn btn-outline-white">Our Services</a>
            </div>
          </div>
          <div className="hero-imgs">
            <RotatingImage srcs={GALLERY} className="hero-img-big" />
          </div>
        </div>
      </div>
    </section>
  )
}

function WhyBar() {
  return (
    <div className="why-bar">
      <div className="container">
        <div className="why-grid">
          <div className="why-item">
            <strong><AnimatedCounter to={100} suffix="%" /></strong>
            <span>Satisfaction Guaranteed</span>
          </div>
          <div className="why-item">
            <strong><AnimatedCounter to={5} suffix="★" /></strong>
            <span>Locally Trusted</span>
          </div>
          <div className="why-item">
            <strong>Free</strong>
            <span>Estimates</span>
          </div>
          <div className="why-item">
            <strong>Safe</strong>
            <span>Soft Wash Method</span>
          </div>
        </div>
      </div>
    </div>
  )
}


function Services() {
  return (
    <section className="services" id="services">
      <div className="container">
        <RevealOnScroll>
          <p className="section-label">What We Do</p>
          <h2 className="section-title">Our Services</h2>
          <p className="section-sub">
            From rooftops to driveways, we keep every surface of your home
            looking its best with professional, safe cleaning solutions.
          </p>
        </RevealOnScroll>
        <div className="services-grid">
          {SERVICES.map((s, i) => (
            <RevealOnScroll key={s.title} delay={i * 80}>
              <div className="service-card">
                <div className="service-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  )
}

function Rewards() {
  return (
    <section className="rewards" id="rewards">
      <div className="container">
        <RevealOnScroll>
          <p className="section-label">Membership</p>
          <h2 className="section-title">Squirts Rewards — Free to Join</h2>
          <p className="section-sub">Sign up for our free rewards program and start saving on every service.</p>
        </RevealOnScroll>
        <div className="rewards-inner">
          <ul className="rewards-list">
            {REWARDS.map((r, i) => (
              <RevealOnScroll key={r} delay={i * 60}>
                <li>
                  <span className="check">✔</span>
                  <span>{r}</span>
                </li>
              </RevealOnScroll>
            ))}
          </ul>
          <RevealOnScroll delay={100}>
            <div className="rewards-card">
              <div className="rewards-badge">Free Membership</div>
              <h3>Join Squirts Rewards</h3>
              <p>Mention the rewards program when requesting your quote and we'll get you signed up — no fees, no catches.</p>
              <a href="#contact" className="btn btn-white">Request a Quote &amp; Join</a>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  )
}

function ContactForm() {
  const formRef = useRef()
  const [status, setStatus] = useState(null)
  const handleSubmit = async e => {
    e.preventDefault()
    setStatus('sending')
    try {
      await emailjs.sendForm(EJS_SERVICE, EJS_TEMPLATE, formRef.current, EJS_KEY)
      setStatus('success')
      formRef.current.reset()
    } catch {
      setStatus('error')
    }
  }
  return (
    <section className="contact" id="contact">
      <div className="container">
        <RevealOnScroll>
          <p className="section-label">Get In Touch</p>
          <h2 className="section-title">Request a Free Quote</h2>
          <p className="section-sub">Ready to get started? Reach out and we'll get back to you with a free, no-obligation estimate.</p>
        </RevealOnScroll>
        <div className="contact-inner">
          <RevealOnScroll>
            <div className="contact-info">
              <div className="contact-detail">
                <span className="icon">📞</span>
                <div><h4>Phone / Text</h4><p><a href="tel:5078609106">(507) 860-9106</a></p></div>
              </div>
              <div className="contact-detail">
                <span className="icon">📍</span>
                <div><h4>Service Area</h4><p>Southern Minnesota &amp; surrounding areas</p></div>
              </div>
              <div className="contact-detail">
                <span className="icon">📲</span>
                <div>
                  <h4>Follow Us</h4>
                  <p>
                    <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
                    {' · '}
                    <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
                  </p>
                </div>
              </div>
              <div className="contact-detail">
                <span className="icon">🕐</span>
                <div><h4>Response Time</h4><p>We typically respond within 24 hours</p></div>
              </div>
            </div>
          </RevealOnScroll>
          <RevealOnScroll delay={120}>
            <form className="quote-form" ref={formRef} onSubmit={handleSubmit}>
              <h3>Send Us a Message</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="first_name">First Name</label>
                  <input id="first_name" name="first_name" type="text" required placeholder="John" />
                </div>
                <div className="form-group">
                  <label htmlFor="last_name">Last Name</label>
                  <input id="last_name" name="last_name" type="text" required placeholder="Smith" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" required placeholder="john@email.com" />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input id="phone" name="phone" type="tel" placeholder="(507) 000-0000" />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="service">Service Interested In</label>
                <select id="service" name="service" required>
                  <option value="">Select a service…</option>
                  <option>House Washing</option>
                  <option>Exterior Window Washing</option>
                  <option>Driveway / Sidewalk Cleaning</option>
                  <option>Gutter Cleaning</option>
                  <option>Roof Cleaning</option>
                  <option>Multiple Services / Not Sure</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="address">Property Address</label>
                <input id="address" name="address" type="text" placeholder="123 Main St, City, MN" />
              </div>
              <div className="form-group">
                <label htmlFor="message">Additional Details</label>
                <textarea id="message" name="message" placeholder="Tell us more about your project…" />
              </div>
              <button type="submit" className="btn btn-blue" style={{ width: '100%' }} disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send Request'}
              </button>
              {status === 'success' && <p className="form-status success">✅ Message sent! We'll be in touch within 24 hours.</p>}
              {status === 'error'   && <p className="form-status error">❌ Something went wrong. Please call us at (507) 860-9106.</p>}
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <img src="/images/logo.png" alt="Squirts Soft Wash" className="footer-logo-img" />
            <p>Locally owned exterior cleaning company serving Southern Minnesota. Safe methods, quality results, hassle-free service.</p>
          </div>
          <div>
            <h4>Services</h4>
            <ul className="footer-links">
              <li><a href="#services">House Washing</a></li>
              <li><a href="#services">Window Washing</a></li>
              <li><a href="#services">Driveway Cleaning</a></li>
              <li><a href="#services">Gutter Cleaning</a></li>
              <li><a href="#services">Roof Cleaning</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul className="footer-links">
              <li><a href="#rewards">Squirts Rewards</a></li>
              <li><a href="#contact">Get a Quote</a></li>
              <li><a href="tel:5078609106">(507) 860-9106</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Squirts Soft Wash LLC. All rights reserved.</span>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Navbar />
      <Hero />

      {/* Wave: deep navy → light blue */}
      <div style={{ '--above': 'var(--blue-light)', background: 'var(--blue-deep)' }} className="wave-wrap">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="wave-svg">
          <path d="M0,35 C360,70 1080,0 1440,35 L1440,70 L0,70 Z" fill="var(--blue-light)" />
        </svg>
      </div>

      <WhyBar />

      {/* Wave: light blue → white */}
      <div style={{ background: 'var(--blue-light)' }} className="wave-wrap">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="wave-svg">
          <path d="M0,35 C480,0 960,70 1440,35 L1440,70 L0,70 Z" fill="white" />
        </svg>
      </div>

      <PhotoGallery />

      {/* Wave: white → navy */}
      <div style={{ background: 'white' }} className="wave-wrap">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="wave-svg">
          <path d="M0,35 C360,70 1080,0 1440,35 L1440,70 L0,70 Z" fill="var(--blue-navy)" />
        </svg>
      </div>

      <Services />

      {/* Wave: navy → white */}
      <div style={{ background: 'var(--blue-navy)' }} className="wave-wrap">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="wave-svg">
          <path d="M0,35 C480,0 960,70 1440,35 L1440,70 L0,70 Z" fill="white" />
        </svg>
      </div>

      <Rewards />

      {/* Wave: white → bg */}
      <div style={{ background: 'white' }} className="wave-wrap">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="wave-svg">
          <path d="M0,35 C360,70 1080,0 1440,35 L1440,70 L0,70 Z" fill="var(--bg)" />
        </svg>
      </div>

      <ContactForm />
      <Footer />
    </>
  )
}
