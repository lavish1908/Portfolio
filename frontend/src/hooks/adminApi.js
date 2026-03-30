import axios from 'axios'
const getBase = () => import.meta.env.VITE_API_URL || ''

export const adminApi = {
  login:         (pwd)     => axios.post(`${getBase()}/api/admin/login`, { password: pwd }),
  getComments:   (pwd)     => axios.get(`${getBase()}/api/admin/comments`, { headers: { 'X-Admin-Password': pwd } }),
  deleteComment: (id, pwd) => axios.delete(`${getBase()}/api/admin/comments/${id}`, { headers: { 'X-Admin-Password': pwd } }),
  toggleComments:(pwd)     => axios.post(`${getBase()}/api/admin/comments/toggle`, {}, { headers: { 'X-Admin-Password': pwd } }),
  getAnalytics:  (pwd)     => axios.get(`${getBase()}/api/admin/analytics`, { headers: { 'X-Admin-Password': pwd } }),
  getPublic:     ()        => axios.get(`${getBase()}/api/comments`),
}
