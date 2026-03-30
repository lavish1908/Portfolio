import React, { useEffect, useRef } from 'react'
import { useLikes } from '../hooks/useLikes'
import './FloatingLike.css'

export default function FloatingLike() {
  const { count, liked, toggle, loading } = useLikes()
  const btnRef = useRef(null)

  const handleClick = () => {
    toggle()
    // Spawn particles
    for (let i = 0; i < 6; i++) {
      spawnParticle(btnRef.current)
    }
  }

  return (
    <div className="floating-like-wrap">
      <button
        ref={btnRef}
        className={`floating-like-btn ${liked ? 'liked' : ''} ${loading ? 'loading' : ''}`}
        onClick={handleClick}
        title={liked ? 'Unlike' : 'Like this portfolio'}
        aria-label="Like"
      >
        <svg viewBox="0 0 24 24" className="heart-icon" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <span className="like-count">{count}</span>
      </button>
      <div className="like-label">{liked ? 'Liked!' : 'Like'}</div>
    </div>
  )
}

function spawnParticle(origin) {
  if (!origin) return
  const rect = origin.getBoundingClientRect()
  const p = document.createElement('div')
  p.className = 'like-particle'
  p.style.left = rect.left + rect.width / 2 + 'px'
  p.style.top  = rect.top  + rect.height / 2 + 'px'
  const angle = Math.random() * 360
  const dist  = 40 + Math.random() * 40
  p.style.setProperty('--tx', Math.cos(angle) * dist + 'px')
  p.style.setProperty('--ty', Math.sin(angle) * dist + 'px')
  document.body.appendChild(p)
  p.addEventListener('animationend', () => p.remove())
}
