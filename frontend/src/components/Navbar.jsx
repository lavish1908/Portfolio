import React, { useState, useEffect } from 'react'
import './Navbar.css'
import ResumeModal from './ResumeModal'

const links = ['About', 'Skills', 'Experience', 'Projects', 'Blog', 'Guestbook', 'Contact']

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const handleNav = (id) => {
    const el = document.getElementById(id.toLowerCase())
    el?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const openResume = () => {
    setResumeOpen(true)
    setMenuOpen(false)
  }

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-logo">
          <span className="status-dot" />
          <span className="logo-text">lavish<span className="logo-at">@</span>dev<span className="logo-dim">:~$</span></span>
        </div>
        <ul className="nav-links">
          {links.map(l => (
            <li key={l}>
              <button onClick={() => handleNav(l)} className="nav-btn">{l}</button>
            </li>
          ))}
          <li>
            <button onClick={openResume} className="nav-btn nav-btn-resume">↓ Resume</button>
          </li>
        </ul>
        <button className="hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          <span /><span /><span />
        </button>
        {menuOpen && (
          <div className="mobile-menu">
            {links.map(l => (
              <button key={l} onClick={() => handleNav(l)} className="mobile-link">{l}</button>
            ))}
            <button onClick={openResume} className="mobile-link mobile-link-resume">↓ View Resume</button>
          </div>
        )}
      </nav>
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  )
}
