import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'

// Error boundary — if any component crashes, show an error instead of blank page
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(e) { return { error: e } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '40px', fontFamily: 'monospace', color: '#00ff41', background: '#050a06', minHeight: '100vh' }}>
          <h2 style={{ color: '#ff4d6d' }}>// render_error</h2>
          <pre style={{ color: '#9db89d', marginTop: '16px', whiteSpace: 'pre-wrap' }}>
            {this.state.error?.message}
          </pre>
          <p style={{ color: '#5a705a', marginTop: '24px' }}>
            Open browser console (F12) for full stack trace.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)
