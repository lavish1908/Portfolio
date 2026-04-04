import React from 'react'
import { useInView } from '../hooks/useInView'
import './Projects.css'

const projects = [
  {
    num: '// project_01',
    name: 'Real-Time Trading Platform',
    desc: 'Microservices-based trading system with Order, Trade, Portfolio, and Notification services — designed for low-latency, high-throughput financial data.',
    points: [
      'Event-driven architecture via Apache Kafka between services',
      'Redis-based caching for real-time price alerts',
      'API Gateway with JWT/OAuth2 + RBAC + service discovery',
      'PostgreSQL schemas engineered for trade query performance',
      'Dockerized, deployed on AWS with GitHub Actions CI/CD',
    ],
    tech: ['Java', 'Spring Boot', 'Kafka', 'Redis', 'PostgreSQL', 'Docker', 'AWS', 'OAuth2'],
    link: 'https://github.com/lavish1908',
  },
  {
    num: '// project_02',
    name: 'MERN Stack Art Marketplace',
    desc: 'Full-stack marketplace with secure auth, role-based access, and modular backend architecture built for scale and maintainability.',
    points: [
      'JWT-based auth with RBAC for buyers/sellers',
      'Modular backend: controllers, services, models separation',
      'Secure order management and user interaction flows',
      'RESTful API with clean frontend integration',
    ],
    tech: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT', 'REST'],
    link: 'https://github.com/lavish1908',
  },
]

function ProjectCard({ project, delay }) {
  const [ref, inView] = useInView()
  return (
    <div ref={ref} className={`project-card fade-up ${inView ? 'visible' : ''}`} style={{ transitionDelay: delay }}>
      <div className="project-glow" />
      <div className="project-num">{project.num}</div>
      <div className="project-name">{project.name}</div>
      <div className="project-desc">{project.desc}</div>
      <ul className="project-points">
        {project.points.map(p => <li key={p}>{p}</li>)}
      </ul>
      <div className="project-tech">
        {project.tech.map(t => <span key={t} className="project-tag">{t}</span>)}
      </div>
      <a href={project.link} target="_blank" rel="noreferrer" className="project-link">
        View on GitHub →
      </a>
    </div>
  )
}

export default function Projects() {
  const [ref, inView] = useInView()
  return (
    <section id="projects" style={{ background: 'var(--bg)', position: 'relative', zIndex: 1 }}>
      <div className="section-inner" ref={ref}>
        <div className={`section-header fade-up ${inView ? 'visible' : ''}`}>
          <span className="section-num">04</span>
          <h2 className="section-title">Projects</h2>
          <div className="section-line" />
        </div>
        <div className="projects-grid">
          {projects.map((p, i) => <ProjectCard key={p.name} project={p} delay={`${i * 0.15}s`} />)}
        </div>
      </div>
    </section>
  )
}
