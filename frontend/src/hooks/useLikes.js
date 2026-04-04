import { useState, useEffect } from 'react'
import axios from 'axios'
import { Client } from '@stomp/stompjs'
import { getWsUrl } from './wsUrl'

const getBase = () => import.meta.env.VITE_API_URL || ''

export function useLikes() {
  const [count, setCount]     = useState(0)
  const [liked, setLiked]     = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const base = getBase()
    axios.get(`${base}/api/likes`)
      .then(r => { setCount(r.data.count); setLiked(r.data.liked) })
      .catch(e => console.warn('GET /api/likes failed', e.message))

    const client = new Client({ brokerURL: getWsUrl(), onStompError: f => console.warn('STOMP:', f), reconnectDelay: 5000 })
    client.onConnect = () => {
      client.subscribe('/topic/likes', msg => {
        try {
          const { payload } = JSON.parse(msg.body)
          setCount(payload.count)
        } catch(e) {}
      })
    }
    client.activate()
    return () => { try { client.deactivate() } catch(e) {} }
  }, [])

  const toggle = async () => {
    if (loading) return
    setLoading(true)
    try {
      const base = getBase()
      const r = await axios.post(`${base}/api/likes/toggle`)
      setCount(r.data.count); setLiked(r.data.liked)
    } catch(e) {
      console.error('Like toggle failed:', e.response?.data || e.message)
    } finally { setLoading(false) }
  }

  return { count, liked, toggle, loading }
}
