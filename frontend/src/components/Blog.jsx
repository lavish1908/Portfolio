import React from 'react'
import { useInView } from '../hooks/useInView'
import './Blog.css'

const drafts = [
  {
    status: '// draft',
    title: 'How Event-Driven Architecture Saved Our Trade System at 3AM',
    desc: 'Lessons from debugging a Kafka consumer lag issue in a live derivatives platform during on-call support.',
  },
  {
    status: '// draft',
    title: 'SQL Query Optimization in High-Volume Fintech Systems',
    desc: 'Practical patterns for improving query performance when your database processes millions of trades daily.',
  },
  {
    status: '// draft',
    title: 'Building a Microservices Trading Platform from Scratch',
    desc: 'A deep-dive into architecture decisions, tradeoffs, and patterns behind my personal trading platform project.',
  },
]

export default function Blog() {
  const [ref, inView] = useInView()
  return (
    <section id="blog" style={{ background: 'var(--bg2)', position: 'relative', zIndex: 1 }}>
      <div className="section-inner" ref={ref}>
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">05</span>
          <h2 className="section-title">Blog</h2>
          <div className="section-line" />
        </div>

        <div className={`blog-grid fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
          {drafts.map((d) => (
            <div key={d.title} className="blog-card">
              <div className="blog-card-status">{d.status}</div>
              <div className="blog-card-title">{d.title}</div>
              <div className="blog-card-desc">{d.desc}</div>
              <div className="coming-soon-badge">Coming Soon</div>
            </div>
          ))}
        </div>

        <div className={`blog-terminal fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.25s' }}>
          <div className="terminal-line">
            <span className="t-prompt">lavish@blog</span>
            <span className="t-cmd"> $ init articles --topic=fintech,distributed-systems</span>
          </div>
          <div className="terminal-line">
            <span className="t-out">→ Drafting articles on distributed systems &amp; fintech engineering...</span>
          </div>
          <div className="terminal-line">
            <span className="t-out">→ First post dropping soon. Follow on </span>
            <a href="https://www.linkedin.com/in/lavish-gupta-dev/" target="_blank" rel="noreferrer" className="t-link">LinkedIn</a>
            <span className="t-out"> for updates.</span>
          </div>
          <div className="terminal-line">
            <span className="t-prompt">lavish@blog</span>
            <span className="t-cmd"> $ _</span>
            <span className="terminal-cursor" />
          </div>
        </div>
      </div>
    </section>
  )
}
