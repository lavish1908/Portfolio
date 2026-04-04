import React from 'react'
import './Hero.css'

const stats = [
  { num: '50+', label: 'Production Changes' },
  { num: '10+', label: 'Global Banks Served' },
  { num: '220+', label: 'LeetCode Solved' },
]

export default function Hero() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  const downloadResume = () => {
    const base = import.meta.env.VITE_API_URL || ''
    window.open(`${base}/api/resume`, '_blank')
  }

  return (
    <section id="hero" className="hero">
      <div className="hero-content">
        <div className="hero-tag">
          <span className="hero-tag-line" />
          Backend Engineer · Fintech · Distributed Systems
        </div>
        <h1 className="hero-name">Lavish<br/>Gupta</h1>
        <p className="hero-subtitle">
          Building systems that <em>process millions of trades</em> daily
        </p>
        <p className="hero-desc">
          Software Developer at ION Trading, architecting high-throughput
          derivatives platforms for 10+ global banks. Specialized in event-driven
          microservices, distributed systems, and building things that actually scale.
        </p>
        <div className="hero-cta">
          <button className="btn btn-primary"  onClick={() => scrollTo('projects')}>View Work</button>
          <button className="btn btn-outline"  onClick={() => scrollTo('contact')}>Get In Touch</button>
          <button className="btn btn-outline btn-resume" onClick={downloadResume}>↓ Resume</button>
          <a className="btn btn-outline" href="https://github.com/lavish1908" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
      <div className="hero-stats">
        {stats.map(s => (
          <div key={s.label} className="stat-item">
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
