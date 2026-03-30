import React from 'react'
import { useInView } from '../hooks/useInView'
import './Experience.css'

const experiences = [
  {
    date: 'Jan 2025 — Present',
    company: 'ION Trading India',
    role: 'Software Developer · Noida, India',
    points: [
      'Delivered <strong>50+ production changes</strong> — features, bug fixes, and enhancements — for a derivatives platform serving 10+ global banks.',
      'Optimized <strong>SQL queries and DB schemas</strong> in MySQL and Oracle for high-volume transactional workloads.',
      'Built and automated <strong>CI/CD workflows</strong> using Jenkins + Atlassian APIs, eliminating manual post-sprint cleanup.',
      'Resolved <strong>3+ production incidents on-call</strong> by debugging distributed system failures with minimal downtime.',
      'Wrote <strong>JUnit unit tests</strong> and <strong>Robot Framework acceptance tests</strong>, reducing production regressions.',
      'Developed backend services and REST APIs in <strong>Java and Python</strong>; maintained UI components in C#.',
    ]
  },
  {
    date: 'Jan 2024 — Mar 2024',
    company: 'Digital India Corporation',
    role: 'Cybersecurity Intern · New Delhi, India',
    points: [
      'Performed <strong>penetration testing</strong> across 2 web apps, identifying <strong>6+ XSS and SQL injection vulnerabilities</strong>.',
      'Implemented <strong>input sanitization and CSP headers</strong>, eliminating all critical vulnerabilities from the security audit.',
    ]
  },
]

function TimelineItem({ exp, delay }) {
  const [ref, inView] = useInView()
  return (
    <div ref={ref} className={`timeline-item fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: delay }}>
      <div className="timeline-dot" />
      <div className="timeline-date">{exp.date}</div>
      <div className="timeline-company">{exp.company}</div>
      <div className="timeline-role">{exp.role}</div>
      <div className="timeline-body">
        {exp.points.map((p, i) => (
          <div key={i} className="timeline-point" dangerouslySetInnerHTML={{ __html: p }} />
        ))}
      </div>
    </div>
  )
}

export default function Experience() {
  const [ref, inView] = useInView()
  return (
    <section id="experience" style={{ background: 'var(--bg2)', position: 'relative', zIndex: 1 }}>
      <div className="section-inner" ref={ref}>
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">03</span>
          <h2 className="section-title">Experience</h2>
          <div className="section-line" />
        </div>
        <div className="timeline">
          {experiences.map((exp, i) => (
            <TimelineItem key={exp.company} exp={exp} delay={`${i * 0.15}s`} />
          ))}
        </div>
      </div>
    </section>
  )
}
