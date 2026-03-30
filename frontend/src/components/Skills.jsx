import React, { useEffect, useRef } from 'react'
import { useInView } from '../hooks/useInView'
import './Skills.css'

const groups = [
  { title: 'Languages',         tags: [{ t: 'Java', p: true }, { t: 'Python', p: true }, { t: 'C++' }, { t: 'C#' }, { t: 'JavaScript' }, { t: 'SQL' }] },
  { title: 'Frameworks',        tags: [{ t: 'Spring Boot', p: true }, { t: 'Kafka', p: true }, { t: 'Spring Security' }, { t: 'Hibernate/JPA' }, { t: 'REST APIs' }, { t: 'JUnit' }, { t: 'Guice' }] },
  { title: 'Databases & Cache', tags: [{ t: 'PostgreSQL', p: true }, { t: 'MySQL', p: true }, { t: 'Oracle DB' }, { t: 'Redis' }] },
  { title: 'Infrastructure',    tags: [{ t: 'Docker', p: true }, { t: 'AWS', p: true }, { t: 'Jenkins' }, { t: 'GitHub Actions' }, { t: 'Linux/Unix' }, { t: 'Git' }] },
  { title: 'Concepts',          tags: [{ t: 'Microservices', p: true }, { t: 'System Design' }, { t: 'Distributed Systems' }, { t: 'Event-Driven Arch' }, { t: 'JWT/OAuth2' }, { t: 'CI/CD' }, { t: 'DSA' }] },
  { title: 'Testing',           tags: [{ t: 'JUnit', p: true }, { t: 'Robot Framework' }, { t: 'Acceptance Testing' }, { t: 'Penetration Testing' }] },
]

const bars = [
  { name: 'Java / Spring Boot',    pct: 90 },
  { name: 'Microservices / Kafka', pct: 85 },
  { name: 'SQL / Databases',       pct: 82 },
  { name: 'Docker / AWS / CI/CD',  pct: 78 },
  { name: 'Python',                pct: 75 },
  { name: 'System Design / DSA',   pct: 80 },
]

function SkillBar({ name, pct, animate }) {
  const fillRef = useRef(null)
  useEffect(() => {
    if (animate && fillRef.current) {
      setTimeout(() => { fillRef.current.style.width = pct + '%' }, 100)
    }
  }, [animate, pct])
  return (
    <div className="skill-bar-item">
      <div className="skill-bar-top">
        <span className="skill-bar-name">{name}</span>
        <span className="skill-bar-pct">{pct}%</span>
      </div>
      <div className="skill-bar-track">
        <div className="skill-bar-fill" ref={fillRef} style={{ width: 0, transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)' }} />
      </div>
    </div>
  )
}

export default function Skills() {
  const [ref, inView] = useInView()
  const [barsRef, barsInView] = useInView({ threshold: 0.3 })
  return (
    <section id="skills" style={{ background: 'var(--bg)', position: 'relative', zIndex: 1 }}>
      <div className="section-inner" ref={ref}>
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">02</span>
          <h2 className="section-title">Skills</h2>
          <div className="section-line" />
        </div>
        <div className={`skills-grid fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
          {groups.map(g => (
            <div className="skill-group" key={g.title}>
              <div className="skill-group-title">{g.title}</div>
              <div className="skill-tags">
                {g.tags.map(({ t, p }) => (
                  <span key={t} className={`skill-tag ${p ? 'primary' : ''}`} data-hover>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="skill-bars" ref={barsRef}>
          {bars.map(b => (
            <SkillBar key={b.name} {...b} animate={barsInView} />
          ))}
        </div>
      </div>
    </section>
  )
}
