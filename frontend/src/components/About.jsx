import React from 'react'
import { useInView } from '../hooks/useInView'
import './About.css'

const info = [
  { key: 'location',      val: 'Noida, India',             green: false },
  { key: 'current_role',  val: 'Software Developer @ ION', green: true  },
  { key: 'experience',    val: '1+ yr (professional)',      green: false },
  { key: 'education',     val: 'B.Tech IT · JIIT · 7.9 CGPA', green: false },
  { key: 'leetcode',      val: '220+ problems solved',      green: true  },
  { key: 'domain',        val: 'Fintech · Derivatives',     green: false },
  { key: 'open_to',       val: '\u2713 New opportunities',       green: true  },
  { key: 'primary_stack', val: 'Java · Spring Boot · PostgreSQL', green: false },
  { key: 'frontend',      val: 'React (Vite) · CSS',             green: false },
]

export default function About() {
  const [ref, inView] = useInView()
  return (
    <section id="about" className="about-section">
      <div className="section-inner" ref={ref}>
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">01</span>
          <h2 className="section-title">About</h2>
          <div className="section-line" />
        </div>
        <div className="about-grid">
          <div className={`about-text fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
            <p>I'm a Software Developer at <strong>ION Trading India</strong>, building a derivatives trading platform that processes <strong>millions of trades</strong> for some of the world's largest banks. My core stack is <strong>Java / Spring Boot</strong> — this portfolio's backend is built with it too.</p>
            <p>My work sits at the intersection of <strong>distributed systems</strong>, <strong>financial infrastructure</strong>, and developer tooling. I care deeply about systems that are reliable, observable, and fast under pressure.</p>
            <p>Outside fintech, I build real-time systems and full-stack projects. This portfolio's <strong>frontend is React (Vite)</strong> — the backend that powers the contact form, live likes, and comments is pure <strong>Spring Boot + PostgreSQL</strong>.</p>
            <p>Currently <strong>actively exploring backend & full-stack opportunities</strong> at high-impact companies.</p>
          </div>
          <div className={`fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.2s' }}>
            <div className="about-card">
              <div className="card-label">// profile.json</div>
              {info.map(({ key, val, green }) => (
                <div className="info-row" key={key}>
                  <span className="info-key">{key}</span>
                  <span className={`info-val ${green ? 'green' : ''}`}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
