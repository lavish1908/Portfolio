import axios from 'axios'
const getBase = () => import.meta.env.VITE_API_URL || ''

// Token stored in memory only (not localStorage — XSS safer)
let _token = null
export const setAdminToken  = (t) => { _token = t }
export const clearAdminToken = () => { _token = null }

const tokenHeader = () => ({ 'X-Admin-Token': _token || '' })

export const adminApi = {
  login:            (pwd)  => axios.post(`${getBase()}/api/admin/login`, { password: pwd }),
  logout:           ()     => axios.post(`${getBase()}/api/admin/logout`, {}, { headers: tokenHeader() }).catch(() => {}),
  getComments:      ()     => axios.get(`${getBase()}/api/admin/comments`,   { headers: tokenHeader() }),
  deleteComment:    (id)   => axios.delete(`${getBase()}/api/admin/comments/${id}`, { headers: tokenHeader() }),
  toggleVisibility: (id)   => axios.post(`${getBase()}/api/admin/comments/${id}/toggle-visibility`, {}, { headers: tokenHeader() }),
  toggleComments:   ()     => axios.post(`${getBase()}/api/admin/comments/toggle`, {}, { headers: tokenHeader() }),
  getAnalytics:     ()     => axios.get(`${getBase()}/api/admin/analytics`,  { headers: tokenHeader() }),
  getPublic:        ()     => axios.get(`${getBase()}/api/comments`),
  recordPageView:   ()     => axios.post(`${getBase()}/api/analytics/pageview`).catch(() => {}),
}
