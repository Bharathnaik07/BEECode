import React, { useEffect } from 'react'

export default function Confetti({ count = 40, duration = 3000 }: { count?: number; duration?: number }) {
  useEffect(() => {
    const container = document.createElement('div')
    container.style.position = 'fixed'
    container.style.left = '0'
    container.style.top = '0'
    container.style.width = '100%'
    container.style.height = '100%'
    container.style.pointerEvents = 'none'
    container.style.overflow = 'hidden'
    container.className = 'confetti-container'

    const colors = ['#F43F5E', '#FB923C', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6']

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div')
      const size = Math.floor(Math.random() * 10) + 6
      el.style.position = 'absolute'
      el.style.width = `${size}px`
      el.style.height = `${size * 0.6}px`
      el.style.background = colors[Math.floor(Math.random() * colors.length)]
      el.style.left = `${Math.random() * 100}%`
      el.style.top = `${-10 - Math.random() * 20}%`
      el.style.opacity = `${0.9 - Math.random() * 0.5}`
      el.style.transform = `rotate(${Math.random() * 360}deg)`
      el.style.borderRadius = '2px'
      el.style.willChange = 'transform, opacity'
      el.style.zIndex = '9999'

      const animationDuration = duration / 1000 + Math.random() * 1.2
      el.style.transition = `transform ${animationDuration}s cubic-bezier(.2,.8,.2,1), top ${animationDuration}s linear, opacity ${animationDuration}s linear`

      // small random horizontal drift amount
      const drift = (Math.random() - 0.5) * 30
      setTimeout(() => {
        el.style.top = `${100 + Math.random() * 20}%`
        el.style.transform = `translateX(${drift}vw) rotate(${Math.random() * 720}deg)`
        el.style.opacity = '0'
      }, 20)

      container.appendChild(el)
    }

    document.body.appendChild(container)

    const cleanup = setTimeout(() => {
      container.remove()
    }, duration + 1200)

    return () => {
      clearTimeout(cleanup)
      if (container.parentNode) container.remove()
    }
  }, [count, duration])

  return null
}
