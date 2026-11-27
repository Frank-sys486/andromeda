import { useEffect } from 'react'

export function useSiteEffects(view, setActiveSection, setScrolled, authorized) {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const items = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      items.forEach(element => element.classList.add('in'))
      return
    }
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in')
          reveal.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' })
    items.forEach(element => {
      if (reduceMotion) element.classList.add('in')
      else reveal.observe(element)
    })

    const nav = new IntersectionObserver(entries => {
      const active = entries.find(entry => entry.isIntersecting)
      if (active) setActiveSection(active.target.id)
    }, { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('#destinations, #onboard, #yacht3d, #reviews, #booking').forEach(element => nav.observe(element))

    return () => {
      reveal.disconnect()
      nav.disconnect()
    }
  }, [view, authorized, setActiveSection])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hero = document.getElementById('heroBg')
    let frame = null
    function update() {
      const y = window.scrollY
      setScrolled(y > 40 || authorized || view !== 'book')
      if (hero && !reduceMotion && !authorized && view === 'book' && y < window.innerHeight * 1.2) {
        hero.style.transform = `translateY(${y * 0.12}px) scale(1.12)`
      }
      frame = null
    }
    function onScroll() {
      if (frame === null) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [view, authorized, setScrolled])
}
