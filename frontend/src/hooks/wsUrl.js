// wsUrl.js
// Derives WebSocket URL from wherever the frontend is served.
// Dev (Vite proxy): window.location.host = localhost:3000  → ws://localhost:3000/ws/websocket
//                  Vite proxy routes /ws → :8080 transparently
// Prod (nginx):    window.location.host = your-ec2-ip      → ws://your-ec2-ip/ws/websocket
//                  nginx proxies /ws → backend:8080
// VITE_API_URL is only needed if backend is on a DIFFERENT host than frontend.
export function getWsUrl() {
  const base = import.meta.env.VITE_API_URL
  if (base) {
    // external backend (different domain/IP)
    return base.replace(/^http/, 'ws') + '/ws/websocket'
  }
  // same host as frontend — always correct in both dev and prod
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}/ws/websocket`
}
