import React, { useState, useEffect, useCallback, useRef } from 'react'
import { adminApi, setAdminToken, clearAdminToken } from '../hooks/adminApi'
import './AdminPanel.css'

const AUTO_LOGOUT_MS   = 5 * 60 * 1000   // 5 min idle → auto logout
const REFRESH_INTERVAL = 30 * 1000        // refresh data every 30s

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
  const [password, setPassword]       = useState('')
  const [authed, setAuthed]           = useState(false)
  const [authErr, setAuthErr]         = useState('')
  const [logging, setLogging]         = useState(false)
  const [loginCooldown, setLoginCooldown] = useState(0)
  const [comments, setComments]       = useState([])
  const [enabled, setEnabled]         = useState(true)
  const [analytics, setAnalytics]     = useState(null)
  const [tab, setTab]                 = useState('comments')
  const [status, setStatus]           = useState('')
  const [refreshing, setRefreshing]   = useState(false)
  const [lastRefresh, setLastRefresh] = useState(null)
  const [idleWarning, setIdleWarning] = useState(false)

  const lastActivityRef = useRef(Date.now())

  const flash = (msg) => { setStatus(msg); setTimeout(() => setStatus(''), 2500) }

  const logout = useCallback(() => {
    clearAdminToken()
    adminApi.logout()
    setAuthed(false)
    setPassword('')
    setComments([])
    setAnalytics(null)
    setIdleWarning(false)
    setStatus('')
  }, [])

  // ── Idle timeout ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!authed) return
    const bump = () => { lastActivityRef.current = Date.now(); setIdleWarning(false) }
    window.addEventListener('mousemove', bump)
    window.addEventListener('keydown', bump)
    window.addEventListener('click', bump)
    const t = setInterval(() => {
      const idle = Date.now() - lastActivityRef.current
      if (idle >= AUTO_LOGOUT_MS) { flash('Session expired — logged out.'); setTimeout(logout, 1500) }
      else if (idle >= AUTO_LOGOUT_MS - 5 * 60 * 1000) setIdleWarning(true)
    }, 60 * 1000)
    return () => { clearInterval(t); window.removeEventListener('mousemove', bump); window.removeEventListener('keydown', bump); window.removeEventListener('click', bump) }
  }, [authed, logout])

  // ── Data fetch (silent flag = no spinner) ────────────────────────────────
  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true)
    try {
      const [cr, pr, ar] = await Promise.all([
        adminApi.getComments(),
        adminApi.getPublic(),
        adminApi.getAnalytics(),
      ])
      setComments(cr.data)
      setEnabled(pr.data.enabled)
      setAnalytics(ar.data)
      setLastRefresh(new Date())
    } catch(e) {
      if (e?.response?.status === 401) { logout(); return }
      if (!silent) flash('Refresh failed.')
    } finally { if (!silent) setRefreshing(false) }
  }, [logout])

  // ── Auto-refresh ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!authed) return
    const t = setInterval(() => fetchData(true), REFRESH_INTERVAL)
    return () => clearInterval(t)
  }, [authed, fetchData])

  // ── Login cooldown ────────────────────────────────────────────────────────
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
      const r = await adminApi.login(password)
      setAdminToken(r.data.token)   // store session token in memory
      await fetchData(false)
      lastActivityRef.current = Date.now()
      setAuthed(true)
      setAuthErr('')
    } catch {
      setAuthErr('Invalid password.')
      startLoginCooldown()
    } finally { setLogging(false) }
  }

  const deleteComment = async (id) => {
    try {
      await adminApi.deleteComment(id)
      setComments(c => c.filter(x => x.id !== id))
      flash('Deleted.')
    } catch(e) {
      if (e?.response?.status === 401) logout()
    }
  }

  const toggleVisibility = async (id) => {
    try {
      const r = await adminApi.toggleVisibility(id)
      setComments(cs => cs.map(c => c.id === id ? { ...c, visible: r.data.visible } : c))
      flash(r.data.visible ? 'Comment shown.' : 'Comment hidden.')
    } catch(e) {
      if (e?.response?.status === 401) logout()
    }
  }

  const toggleComments = async () => {
    try {
      const r = await adminApi.toggleComments()
      setEnabled(r.data.enabled)
      flash(`Guestbook ${r.data.enabled ? 'enabled' : 'disabled'}.`)
    } catch(e) {
      if (e?.response?.status === 401) logout()
    }
  }

  // ── Login screen ──────────────────────────────────────────────────────────
  if (!authed) return (
      <div className="admin-login">
        <div className="admin-login-box">
          <div className="admin-login-title">// lavish@admin — login</div>
          <form onSubmit={login} className="admin-login-form">
            <label className="form-label">// password</label>
            <input type="password" className="form-input" placeholder="Admin password"
                   value={password} onChange={e => setPassword(e.target.value)}
                   disabled={loginCooldown > 0} autoFocus />
            {authErr && <div className="form-feedback error">⚠ {authErr}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}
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
        {idleWarning && (
            <div className="admin-idle-warning">
              ⚠ Session expires in ~5 min due to inactivity. Move mouse to stay logged in.
            </div>
        )}

        <div className="admin-header">
          <div className="admin-title">// lavish@admin:~$</div>
          <div className="admin-controls">
            {status && <span className="admin-status">{status}</span>}
            {lastRefresh && (
                <span className="admin-refresh-time">synced {timeAgo(lastRefresh.toISOString())}</span>
            )}
            <button className={`admin-refresh-btn ${refreshing ? 'spinning' : ''}`}
                    onClick={() => fetchData(false)} disabled={refreshing} title="Refresh">↻</button>
            <button className={`admin-toggle-btn ${enabled ? 'on' : 'off'}`} onClick={toggleComments}>
              Guestbook: <strong>{enabled ? 'ON' : 'OFF'}</strong>
            </button>
            <button className="admin-logout-btn" onClick={logout} title="Logout">⏻ Logout</button>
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
                  <div key={c.id} className={`admin-comment-card ${!c.visible ? 'hidden-comment' : ''}`}>
                    <div className="admin-comment-meta">
                      <span className="admin-comment-name">{c.name}</span>
                      <span className="admin-comment-time">{timeAgo(c.createdAt)}</span>
                      <span className={`admin-badge ${c.visible ? 'visible' : 'hidden'}`}>
                  {c.visible ? 'visible' : 'hidden'}
                </span>
                    </div>
                    <div className="admin-comment-msg">{c.message}</div>
                    <div className="admin-comment-actions">
                      <button className="admin-hide-btn" onClick={() => toggleVisibility(c.id)}>
                        {c.visible ? 'Hide' : 'Show'}
                      </button>
                      <button className="admin-delete-btn" onClick={() => deleteComment(c.id)}>Delete</button>
                    </div>
                  </div>
              ))}
            </div>
        )}

        {tab === 'analytics' && analytics && (
            <div className="analytics-panel">
              <div className="analytics-stats">
                {[
                  { num: analytics.totalUniqueVisitors ?? 0, label: 'Total Unique Visitors' },
                  { num: analytics.todayUniqueVisitors ?? 0, label: 'Today Unique' },
                  { num: analytics.todayPageViews ?? analytics.todayTotalEvents ?? 0, label: 'Page Views Today' },
                  { num: analytics.todayComments ?? 0, label: 'Comments Today' },
                  { num: analytics.resumePreviews ?? 0, label: 'Resume Previews' },
                  { num: analytics.resumeDownloads ?? 0, label: 'Resume Downloads' },
                ].map(({ num, label }) => (
                    <div key={label} className="analytics-stat">
                      <div className="analytics-num">{num}</div>
                      <div className="analytics-label">{label}</div>
                    </div>
                ))}
              </div>
              <div className="analytics-grid">
                <div className="analytics-card">
                  <div className="analytics-card-title">// Daily Unique Visitors</div>
                  {(analytics.dailyVisitors || []).slice(0, 14).map(d => {
                    const max = Math.max(...(analytics.dailyVisitors || []).map(x => x.unique || 1))
                    return (
                        <div key={d.date} className="analytics-row">
                          <span className="analytics-row-key">{d.date}</span>
                          <div className="analytics-bar-wrap">
                            <div className="analytics-bar" style={{ width: `${Math.min(100,(d.unique/max)*100)}%` }} />
                          </div>
                          <span className="analytics-row-val">{d.unique}</span>
                        </div>
                    )
                  })}
                </div>
                <div className="analytics-card">
                  <div className="analytics-card-title-row">
                    <span className="analytics-card-title">// Top IPs</span>
                    <div className="ip-tab-group">
                      {['today', '7d', 'all'].map(k => (
                          <button key={k}
                                  className={`ip-tab ${(analytics._ipTab || 'today') === k ? 'active' : ''}`}
                                  onClick={() => setAnalytics(a => ({ ...a, _ipTab: k }))}>
                            {k === 'today' ? 'Today' : k === '7d' ? '7 Days' : 'All Time'}
                          </button>
                      ))}
                    </div>
                  </div>
                  {(() => {
                    const tab = analytics._ipTab || 'today'
                    const list = tab === 'today'
                        ? (analytics.topIpsToday || [])
                        : tab === '7d'
                            ? (analytics.topIpsLast7 || [])
                            : (analytics.topIpsAllTime || analytics.topIps || [])
                    return list.length === 0
                        ? <div style={{ color: 'var(--text3)', fontSize: 12, padding: '12px 0' }}>No data yet.</div>
                        : list.map((d, i) => (
                            <div key={d.ip} className="analytics-row">
                              <span className="analytics-row-key" style={{ color: i === 0 ? 'var(--green)' : '' }}>{d.ip}</span>
                              <span className="analytics-row-val">{d.count} visits</span>
                            </div>
                        ))
                  })()}
                </div>
              </div>
            </div>
        )}
      </div>
  )
}
