import React, { useState, useRef, useEffect } from 'react'
import { useComments } from '../hooks/useComments'
import { useInView }   from '../hooks/useInView'
import './Comments.css'

const INITIAL_SHOW = 5
const COOLDOWN_S   = 12

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return d < 30 ? `${d}d ago` : new Date(iso).toLocaleDateString('en-IN', { day:'numeric', month:'short' })
}

export default function Comments() {
  const { comments, enabled, submitting, error, success, submit } = useComments()
  const [name, setName]         = useState('')
  const [message, setMessage]   = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [showAll, setShowAll]   = useState(false)
  const [ref, inView]           = useInView()
  const timerRef                = useRef(null)

  const startCooldown = (seconds = COOLDOWN_S) => {
    setCooldown(seconds)
    timerRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const n = name.trim(); const m = message.trim()
    if (!n || n.length < 2 || !m || m.length < 2) return
    await submit(n, m, '')
    setName(''); setMessage('')
    startCooldown()
  }

  useEffect(() => {
    if (error && (error.includes('Hourly') || error.includes('limit'))) startCooldown(60)
  }, [error])

  const disabled = submitting || cooldown > 0 || !name.trim() || !message.trim()
  const visibleComments = showAll ? comments : comments.slice(0, INITIAL_SHOW)
  const hasMore = comments.length > INITIAL_SHOW

  return (
    <section id="guestbook" ref={ref} className="comments-section">
      <div className="section-inner">
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">07</span>
          <h2 className="section-title">Guestbook</h2>
          <div className="section-line" />
        </div>

        {!enabled ? (
          <div className={`comments-disabled fade-up ${inView ? 'visible' : ''}`}>
            Guestbook is currently paused by the owner.
          </div>
        ) : (
          <div className="comments-grid">
            {/* FORM */}
            <div className={`comment-form-wrap fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
              <div className="comment-form-label">Leave a message</div>
              <form className="comment-form" onSubmit={handleSubmit} noValidate>
                {/* Honeypot */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off"
                  aria-hidden="true" onChange={() => {}}
                  style={{ position:'absolute', left:'-9999px', width:'1px', height:'1px', opacity:0 }} />
                <div className="form-group">
                  <label className="form-label">Your Name *</label>
                  <input className="form-input" placeholder="Jane Doe"
                    value={name} onChange={e => setName(e.target.value)} maxLength={80} />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Message * <span className="char-count">{message.length}/500</span>
                  </label>
                  <textarea className="form-textarea"
                    placeholder="Great portfolio! / Open to hire? / Nice work..."
                    value={message} onChange={e => setMessage(e.target.value)} maxLength={500} />
                </div>
                {error && (
                  <div className="form-feedback error">
                    ⚠ {error.includes('Hourly') || error.includes('limit')
                      ? 'Hourly comment limit reached. Come back in a bit!'
                      : error}
                  </div>
                )}
                {success && <div className="form-feedback success">✓ Message posted!</div>}
                <button type="submit" className="btn btn-primary form-submit" disabled={disabled}>
                  {submitting ? 'Posting...' : cooldown > 0 ? `Wait ${cooldown}s...` : 'Post Message →'}
                </button>
                {cooldown > 0 && (
                  <div className="cooldown-bar">
                    <div className="cooldown-fill"
                      style={{ width: `${(cooldown / (error?.includes('Hourly') ? 60 : COOLDOWN_S)) * 100}%` }} />
                  </div>
                )}
              </form>
            </div>

            {/* FEED — latest 5 by default */}
            {comments.length > 0 && (
              <div className={`comment-feed-wrap fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.2s' }}>
                <div className="comment-feed-header">
                  <span className="comment-feed-count">
                    {comments.length} message{comments.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="comment-feed">
                  {visibleComments.map(c => (
                    <div key={c.id} className="comment-card">
                      <div className="comment-header">
                        <span className="comment-name">{c.name}</span>
                        <span className="comment-time">{timeAgo(c.createdAt)}</span>
                      </div>
                      <div className="comment-msg">{c.message}</div>
                    </div>
                  ))}
                </div>
                {hasMore && (
                  <button className="see-more-btn" onClick={() => setShowAll(v => !v)}>
                    {showAll
                      ? '↑ Show less'
                      : `↓ See ${comments.length - INITIAL_SHOW} more`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
