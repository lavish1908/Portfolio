import React from 'react'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-left">
        <strong>Lavish Gupta</strong>
        <span>Software Developer · Noida, India</span>
        <span className="footer-open">✓ Open to opportunities</span>
      </div>
      <div className="footer-center">
        {['GitHub', 'LinkedIn', 'LeetCode'].map((name, i) => {
          const hrefs = [
            'https://github.com/lavish1908',
            'https://linkedin.com/in/lavish-gupta-dev',
            'https://leetcode.com',
          ]
          return (
            <a key={name} href={hrefs[i]} target="_blank" rel="noreferrer" className="footer-link">
              {name}
            </a>
          )
        })}
      </div>
      <div className="footer-right">
        <span className="footer-prompt">lavish@dev:~$</span>
        <span className="terminal-cursor" style={{ width: 6, height: 11 }} />
        <span className="footer-copy">© 2025 Lavish Gupta</span>
      </div>
    </footer>
  )
}
