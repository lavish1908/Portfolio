import React, { useState, useRef } from 'react'
import { useInView } from '../hooks/useInView'
import axios from 'axios'
import './Contact.css'

const contactLinks = [
  { label: 'Email',    val: 'guptalavish011@gmail.com',         href: 'mailto:guptalavish011@gmail.com' },
  { label: 'LinkedIn', val: 'linkedin.com/in/lavish-gupta-dev', href: 'https://linkedin.com/in/lavish-gupta-dev' },
  { label: 'GitHub',   val: 'github.com/lavish1908',            href: 'https://github.com/lavish1908' },
  { label: 'Phone',    val: '+91 7906578737',                   href: 'tel:+917906578737' },
]

const INITIAL = { name: '', email: '', subject: '', message: '' }
const COOLDOWN_S = 15

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}
function validate(form) {
  if (!form.name.trim() || form.name.trim().length < 2)
    return 'Please enter your name (min 2 characters).'
  if (!form.email.trim()) return 'Please enter your email address.'
  if (!validateEmail(form.email)) return 'Please enter a valid email (e.g. jane@gmail.com).'
  if (!form.message.trim() || form.message.trim().length < 10)
    return 'Message must be at least 10 characters.'
  return null
}

export default function Contact() {
  const [ref, inView] = useInView()
  const [form, setForm]       = useState(INITIAL)
  const [status, setStatus]   = useState('idle')
  const [errMsg, setErrMsg]   = useState('')
  const [cooldown, setCooldown] = useState(0)
  const timerRef = useRef(null)

  const startCooldown = () => {
    setCooldown(COOLDOWN_S)
    timerRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (cooldown > 0) return
    const validErr = validate(form)
    if (validErr) { setErrMsg(validErr); setStatus('error'); return }
    setStatus('loading'); setErrMsg('')
    try {
      const base = import.meta.env.VITE_API_URL || ''
      await axios.post(`${base}/api/contact`, {
        name: form.name.trim(), email: form.email.trim(),
        subject: form.subject.trim(), message: form.message.trim(),
      })
      setStatus('success')
      setForm(INITIAL)
      startCooldown()
    } catch (err) {
      const httpStatus = err?.response?.status
      const msg = err?.response?.data?.message
      if (httpStatus === 429) {
        setErrMsg('Hourly message limit reached. Please try again later or email me directly.')
      } else if (msg) {
        setErrMsg(msg)
      } else {
        setErrMsg('Something went wrong. Please email me directly at guptalavish011@gmail.com')
      }
      setStatus('error')
      startCooldown()
    }
  }

  const btnDisabled = status === 'loading' || cooldown > 0

  return (
    <section id="contact" style={{ background: 'var(--bg)', position: 'relative', zIndex: 1 }}>
      <div className="section-inner" ref={ref}>
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">06</span>
          <h2 className="section-title">Contact</h2>
          <div className="section-line" />
        </div>
        <div className="contact-grid">
          <div className={`fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
            <h3 className="contact-heading">Let's build<br/>something <em>real.</em></h3>
            <p className="contact-text">
              Open to backend engineering roles, freelance projects, and collaboration
              on ambitious distributed systems. I respond within 24 hours.
            </p>
            <div className="contact-links">
              {contactLinks.map(({ label, val, href }) => (
                <a key={label} href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer" className="contact-link">
                  <div>
                    <div className="cl-label">{label}</div>
                    <div className="cl-val">{val}</div>
                  </div>
                  <span className="cl-arrow">→</span>
                </a>
              ))}
            </div>
          </div>

          <div className={`fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.2s' }}>
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label">Your Name *</label>
                <input name="name" className="form-input" placeholder="Jane Doe"
                  value={form.name} onChange={handleChange} maxLength={100} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input name="email" type="email" className="form-input" placeholder="jane@company.com"
                  value={form.email} onChange={handleChange} maxLength={200} />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input name="subject" className="form-input" placeholder="Opportunity / Collaboration / Hello"
                  value={form.subject} onChange={handleChange} maxLength={200} />
              </div>
              <div className="form-group">
                <label className="form-label">Message *</label>
                <textarea name="message" className="form-textarea"
                  placeholder="Tell me about the role or project..."
                  value={form.message} onChange={handleChange} maxLength={5000} />
              </div>

              {status === 'error'   && <div className="form-feedback error">⚠ {errMsg}</div>}
              {status === 'success' && <div className="form-feedback success">✓ Message sent! I'll reply within 24 hours.</div>}

              <button type="submit" className="btn btn-primary form-submit" disabled={btnDisabled}>
                {status === 'loading' ? 'Sending...'
                 : cooldown > 0      ? `Please wait ${cooldown}s...`
                 : 'Send Message →'}
              </button>
              {cooldown > 0 && (
                <div className="cooldown-bar">
                  <div className="cooldown-fill" style={{ width: `${(cooldown / COOLDOWN_S) * 100}%` }} />
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
