import React, { useState, useEffect, useCallback, useRef } from 'react'
import { adminApi } from '../hooks/adminApi'
import './AdminPanel.css'

const AUTO_LOGOUT_MS   = 5 * 60 * 1000
const REFRESH_INTERVAL = 30 * 1000

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export default function AdminPanel() {
  const [password, setPassword]   = useState('')
  const [authed, setAuthed]       = useState(false)
  const [authErr, setAuthErr]     = useState('')
  const [logging, setLogging]     = useState(false)
  const [loginCooldown, setLoginCooldown] = useState(0)
  const [comments, setComments]   = useState([])
  const [enabled, setEnabled]     = useState(true)
  const [analytics, setAnalytics] = useState(null)
  const [tab, setTab]             = useState('comments')
  const [status, setStatus]       = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(null)
  const [idleWarning, setIdleWarning] = useState(false)

  const lastActivityRef = useRef(Date.now())
  const passwordRef     = useRef('')        // keep pwd accessible in intervals

  // Keep passwordRef in sync
  useEffect(() => { passwordRef.current = password }, [password])

  const flash = (msg) => { setStatus(msg); setTimeout(() => setStatus(''), 2500) }

  const logout = useCallback(() => {
    setAuthed(false)
    setPassword('')
    passwordRef.current = ''
    setComments([])
    setAnalytics(null)
    setIdleWarning(false)
    setStatus('')
  }, [])

  // ── Activity tracking → reset idle timer on any interaction ──────────────
  useEffect(() => {
    if (!authed) return
    const bump = () => {
      lastActivityRef.current = Date.now()
      setIdleWarning(false)
    }
    window.addEventListener('mousemove', bump)
    window.addEventListener('keydown', bump)
    window.addEventListener('click', bump)
    return () => {
      window.removeEventListener('mousemove', bump)
      window.removeEventListener('keydown', bump)
      window.removeEventListener('click', bump)
    }
  }, [authed])

  // ── Auto-logout check every 60s ───────────────────────────────────────────
  useEffect(() => {
    if (!authed) return
    const t = setInterval(() => {
      const idle = Date.now() - lastActivityRef.current
      if (idle >= AUTO_LOGOUT_MS) {
        flash('Session expired — logged out.')
        setTimeout(logout, 1500)
      } else if (idle >= AUTO_LOGOUT_MS - 5 * 60 * 1000) {
        // warn 5 min before logout
        setIdleWarning(true)
      }
    }, 60 * 1000)
    return () => clearInterval(t)
  }, [authed, logout])

  // ── Data fetcher (used on login + polling) ────────────────────────────────
  const fetchData = useCallback(async (pwd, silent = false) => {
    if (!silent) setRefreshing(true)
    try {
      const [cr, pr, ar] = await Promise.all([
        adminApi.getComments(pwd),
        adminApi.getPublic(),
        adminApi.getAnalytics(pwd),
      ])
      setComments(cr.data)
      setEnabled(pr.data.enabled)
      setAnalytics(ar.data)
      setLastRefresh(new Date())
    } catch (e) {
      if (!silent) flash('Refresh failed.')
    } finally {
      if (!silent) setRefreshing(false)
    }
  }, [])

  // ── Auto-refresh every 30s while logged in ────────────────────────────────
  useEffect(() => {
    if (!authed) return
    const t = setInterval(() => {
      fetchData(passwordRef.current, true)   // silent = no spinner
    }, REFRESH_INTERVAL)
    return () => clearInterval(t)
  }, [authed, fetchData])

  // ── Login ──────────────────────────────────────────────────────────────────
  const startLoginCooldown = () => {
    setLoginCooldown(10)
    const t = setInterval(() => {
      setLoginCooldown(prev => { if (prev <= 1) { clearInterval(t); return 0 } return prev - 1 })
    }, 1000)
  }

  const login = async (e) => {
    e.preventDefault()
    if (loginCooldown > 0) return
    setLogging(true)
    try {
      await adminApi.login(password)
      await fetchData(password, false)
      lastActivityRef.current = Date.now()
      setAuthed(true)
      setAuthErr('')
    } catch {
      setAuthErr('Invalid password.')
      startLoginCooldown()
    } finally { setLogging(false) }
  }

  const deleteComment = async (id) => {
    await adminApi.deleteComment(id, password)
    setComments(c => c.filter(x => x.id !== id))
    flash('Deleted.')
  }

  const toggleComments = async () => {
    const r = await adminApi.toggleComments(password)
    setEnabled(r.data.enabled)
    flash(`Comments ${r.data.enabled ? 'enabled' : 'disabled'}.`)
  }

  const manualRefresh = () => fetchData(password, false)

  // ── Login screen ──────────────────────────────────────────────────────────
  if (!authed) return (
      <div className="admin-login">
        <div className="admin-login-box">
          <div className="admin-login-title">// lavish@admin — login</div>
          <form onSubmit={login} className="admin-login-form">
            <label className="form-label">// password</label>
            <input type="password" className="form-input" placeholder="Admin password"
                   value={password} onChange={e => setPassword(e.target.value)}
                   disabled={loginCooldown > 0} />
            {authErr && <div className="form-feedback error">⚠ {authErr}</div>}
            <button type="submit" className="btn btn-primary"
                    style={{ width: '100%' }}
                    disabled={logging || loginCooldown > 0}>
              {logging ? 'Verifying...' : loginCooldown > 0 ? `Try again in ${loginCooldown}s` : 'Login →'}
            </button>
            {loginCooldown > 0 && (
                <div className="cooldown-bar" style={{ marginTop: 8 }}>
                  <div className="cooldown-fill" style={{ width: `${(loginCooldown / 10) * 100}%` }} />
                </div>
            )}
          </form>
        </div>
      </div>
  )

  // ── Dashboard ─────────────────────────────────────────────────────────────
  return (
      <div className="admin-panel">
        {/* Idle warning banner */}
        {idleWarning && (
            <div className="admin-idle-warning">
              ⚠ Session expires in ~5 min due to inactivity. Move mouse to stay logged in.
            </div>
        )}

        <div className="admin-header">
          <div className="admin-title">// lavish@admin:~$</div>
          <div className="admin-controls">
            {status && <span className="admin-status">{status}</span>}

            {/* Last refresh timestamp */}
            {lastRefresh && (
                <span className="admin-refresh-time">
              synced {timeAgo(lastRefresh.toISOString())}
            </span>
            )}

            {/* Manual refresh button */}
            <button className={`admin-refresh-btn ${refreshing ? 'spinning' : ''}`}
                    onClick={manualRefresh} disabled={refreshing} title="Refresh data">
              ↻
            </button>

            <button className={`admin-toggle-btn ${enabled ? 'on' : 'off'}`} onClick={toggleComments}>
              Guestbook: <strong>{enabled ? 'ON' : 'OFF'}</strong>
            </button>

            {/* Logout button */}
            <button className="admin-logout-btn" onClick={logout} title="Logout">
              ⏻ Logout
            </button>
          </div>
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'comments' ? 'active' : ''}`} onClick={() => setTab('comments')}>
            // Comments ({comments.length})
          </button>
          <button className={`admin-tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
            // Analytics
          </button>
        </div>

        {tab === 'comments' && (
            <div className="admin-comment-list">
              {comments.length === 0 && <div className="admin-empty">// No comments yet.</div>}
              {comments.map(c => (
                  <div key={c.id} className="admin-comment-card">
                    <div className="admin-comment-meta">
                      <span className="admin-comment-name">{c.name}</span>
                      <span className="admin-comment-time">{timeAgo(c.createdAt)}</span>
                      <span className={`admin-badge ${c.visible ? 'visible' : 'hidden'}`}>
                  {c.visible ? 'visible' : 'hidden'}
                </span>
                    </div>
                    <div className="admin-comment-msg">{c.message}</div>
                    <button className="admin-delete-btn" onClick={() => deleteComment(c.id)}>Delete</button>
                  </div>
              ))}
            </div>
        )}

        {tab === 'analytics' && analytics && (
            <div className="analytics-panel">
              <div className="analytics-stats">
                <div className="analytics-stat">
                  <div className="analytics-num">{analytics.totalUniqueVisitors ?? 0}</div>
                  <div className="analytics-label">Total Unique Visitors</div>
                </div>
                <div className="analytics-stat">
                  <div className="analytics-num">{analytics.todayUniqueVisitors ?? 0}</div>
                  <div className="analytics-label">Today Unique</div>
                </div>
                <div className="analytics-stat">
                  <div className="analytics-num">{analytics.todayTotalEvents ?? 0}</div>
                  <div className="analytics-label">Today Events</div>
                </div>
                <div className="analytics-stat">
                  <div className="analytics-num">{comments.length}</div>
                  <div className="analytics-label">Total Comments</div>
                </div>
                <div className="analytics-stat resume-stat">
                  <div className="analytics-num">{analytics.resumePreviews ?? 0}</div>
                  <div className="analytics-label">Resume Previews</div>
                </div>
                <div className="analytics-stat resume-stat">
                  <div className="analytics-num">{analytics.resumeDownloads ?? 0}</div>
                  <div className="analytics-label">Resume Downloads</div>
                </div>
              </div>

              <div className="analytics-grid">
                <div className="analytics-card">
                  <div className="analytics-card-title">// Daily Unique Visitors</div>
                  {(analytics.dailyVisitors || []).slice(0, 14).map(d => (
                      <div key={d.date} className="analytics-row">
                        <span className="analytics-row-key">{d.date}</span>
                        <div className="analytics-bar-wrap">
                          <div className="analytics-bar"
                               style={{ width: `${Math.min(100, (d.unique / Math.max(...(analytics.dailyVisitors||[]).map(x=>x.unique||1))) * 100)}%` }} />
                        </div>
                        <span className="analytics-row-val">{d.unique}</span>
                      </div>
                  ))}
                </div>
                <div className="analytics-card">
                  <div className="analytics-card-title">// Top IPs</div>
                  {(analytics.topIps || []).map((d, i) => (
                      <div key={d.ip} className="analytics-row">
                  <span className="analytics-row-key" style={{ color: i === 0 ? 'var(--green)' : '' }}>
                    {d.ip}
                  </span>
                        <span className="analytics-row-val">{d.count} visits</span>
                      </div>
                  ))}
                </div>
              </div>
            </div>
        )}
      </div>
  )
}
