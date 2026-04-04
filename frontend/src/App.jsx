import React from 'react'
import { useCursor }   from './hooks/useCursor'
import Navbar          from './components/Navbar'
import Hero            from './components/Hero'
import Ticker          from './components/Ticker'
import About           from './components/About'
import Skills          from './components/Skills'
import Experience      from './components/Experience'
import Projects        from './components/Projects'
import Blog            from './components/Blog'
import Contact         from './components/Contact'
import Comments        from './components/Comments'
import Footer          from './components/Footer'
import FloatingLike    from './components/FloatingLike'
import { adminApi } from './hooks/adminApi'
import AdminPanel      from './components/AdminPanel'

const isAdmin = window.location.pathname === '/admin'
// Record one page view per visit (deduplicated server-side by visitorId+date)
if (!isAdmin) { adminApi.recordPageView() }

export default function App() {
  const { cursorRef, ringRef } = useCursor()

  if (isAdmin) return (
    <>
      <div className="cursor"      ref={cursorRef} />
      <div className="cursor-ring" ref={ringRef} />
      <div className="grid-bg" />
      <AdminPanel />
    </>
  )

  return (
    <>
      <div className="cursor"      ref={cursorRef} />
      <div className="cursor-ring" ref={ringRef} />
      <div className="grid-bg" />
      <Navbar />
      <Hero />
      <Ticker />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Blog />
      <Contact />
      <Comments />
      <Footer />
      <FloatingLike />
    </>
  )
}
