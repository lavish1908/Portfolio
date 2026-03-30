import React from 'react'

const items = [
  'Java & Spring Boot', 'Apache Kafka', 'Microservices Architecture',
  'ION Trading', 'Event-Driven Systems', 'PostgreSQL · MySQL · Oracle',
  'Docker & AWS', 'CI/CD · Jenkins', 'JWT / OAuth2', 'Derivatives Trading',
]
const doubled = [...items, ...items]

export default function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-inner">
        {doubled.map((item, i) => (
          <span key={i} className="ticker-item">{item}</span>
        ))}
      </div>
    </div>
  )
}
