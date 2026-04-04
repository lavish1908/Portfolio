import React, { useState, useEffect } from 'react'
import './ResumeModal.css'

export default function ResumeModal({ open, onClose }) {
  const [previewUrl, setPreviewUrl] = useState(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)

  useEffect(() => {
    if (!open) return
    setLoading(true)
    setError(null)
    const base = import.meta.env.VITE_API_URL || ''
    fetch(`${base}/api/resume/preview-url`)
      .then(r => r.json())
      .then(data => {
        setPreviewUrl(data.url)
        setLoading(false)
      })
      .catch(() => {
        setError('Could not load preview.')
        setLoading(false)
      })
  }, [open])

  const handleDownload = () => {
    // Anchor click avoids Gmail account picker on Android / mobile browsers
    const base = import.meta.env.VITE_API_URL || ''
    const a = document.createElement('a')
    a.href = `${base}/api/resume`
    a.rel = 'noopener noreferrer'
    document.body.appendChild(a)
    a.click()
    setTimeout(() => document.body.removeChild(a), 100)
  }

  // Close on backdrop click or Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="resume-backdrop" onClick={onClose}>
      <div className="resume-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="resume-modal-header">
          <div className="resume-modal-title">
            <span className="resume-modal-tag">// </span>resume.pdf
          </div>
          <div className="resume-modal-actions">
            <button className="resume-download-btn" onClick={handleDownload} title="Download PDF">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Download
            </button>
            <button className="resume-close-btn" onClick={onClose} title="Close">✕</button>
          </div>
        </div>

        {/* Body */}
        <div className="resume-modal-body">
          {loading && (
            <div className="resume-loading">
              <div className="resume-spinner" />
              <span>Loading preview…</span>
            </div>
          )}
          {error && !loading && (
            <div className="resume-error">
              <span>{error}</span>
              <button className="resume-download-btn" onClick={handleDownload}>Download instead</button>
            </div>
          )}
          {previewUrl && !loading && !error && (
            <iframe
              src={previewUrl}
              title="Resume Preview"
              className="resume-iframe"
              allow="autoplay"
            />
          )}
        </div>

        {/* Footer hint */}
        <div className="resume-modal-footer">
          <span className="resume-hint">Press <kbd>Esc</kbd> to close · Click outside to dismiss</span>
        </div>
      </div>
    </div>
  )
}
