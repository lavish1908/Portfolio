import { useState, useEffect } from 'react'
import axios from 'axios'
import { Client } from '@stomp/stompjs'

const getBase = () => import.meta.env.VITE_API_URL || ''

function makeStompClient(base) {
  const wsUrl = base
    ? base.replace(/^http/, 'ws') + '/ws/websocket'
    : 'ws://localhost:8080/ws/websocket'
  return new Client({
    brokerURL: wsUrl,
    onStompError: (f) => console.warn('STOMP error', f),
    reconnectDelay: 10000,
  })
}

export function useComments() {
  const [comments, setComments]     = useState([])
  const [enabled, setEnabled]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState('')
  const [success, setSuccess]       = useState(false)

  useEffect(() => {
    const base = getBase()
    axios.get(`${base}/api/comments`)
      .then(r => { setComments(r.data.comments); setEnabled(r.data.enabled) })
      .catch(e => console.warn('GET /api/comments failed', e.message))

    const client = makeStompClient(base)
    client.onConnect = () => {
      client.subscribe('/topic/comments', msg => {
        try {
          const { type, payload } = JSON.parse(msg.body)
          if (type === 'NEW_COMMENT')          setComments(prev => [payload, ...prev])
          else if (type === 'DELETE_COMMENT')  setComments(prev => prev.filter(c => c.id !== payload.id))
          else if (type === 'COMMENTS_TOGGLE') setEnabled(payload.enabled)
        } catch(e) {}
      })
    }
    client.activate()
    return () => { try { client.deactivate() } catch(e) {} }
  }, [])

  const submit = async (name, message, honeypot = '') => {
    setSubmitting(true); setError(''); setSuccess(false)
    try {
      await axios.post(`${getBase()}/api/comments`, { name, message, honeypot })
      setSuccess(true)
    } catch(e) {
      const status = e?.response?.status
      const msg = e?.response?.data?.message
      if (status === 429) setError('Too many messages. Please wait before posting again.')
      else if (status === 400) setError(msg || 'Message not allowed. Please revise.')
      else setError('Failed to post. Is the backend running?')
      console.error('Comment post failed:', e.response?.data || e.message)
    } finally { setSubmitting(false) }
  }

  return { comments, enabled, submitting, error, success, submit }
}
