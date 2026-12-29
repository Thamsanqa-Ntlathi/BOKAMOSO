import { useEffect, type RefObject } from 'react'

/**
 * Lightweight GPU-only parallax scope. Elements carrying data-depth move at
 * distinct rates in response to scroll and (on non-touch devices) pointer position.
 * Disabled completely when the learner prefers reduced motion.
 */
export function useParallaxScope<T extends HTMLElement>(ref: RefObject<T | null>, strength = 1) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motionQuery.matches) return

    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'))
    let raf = 0
    let pointerX = 0
    let pointerY = 0
    let currentX = 0
    let currentY = 0

    const apply = () => {
      raf = 0
      if (motionQuery.matches) return
      const rect = el.getBoundingClientRect()
      if (rect.bottom < -160 || rect.top > window.innerHeight + 160) return
      const progress = rect.top + rect.height / 2 - window.innerHeight / 2
      currentX += (pointerX - currentX) * 0.12
      currentY += (pointerY - currentY) * 0.12
      for (const layer of layers) {
        const depth = Number(layer.dataset.depth || 0)
        const x = -currentX * depth * 34 * strength
        const y = (progress * depth * 0.2 - currentY * depth * 18) * strength
        layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
      }
      if (Math.abs(pointerX - currentX) > 0.01 || Math.abs(pointerY - currentY) > 0.01) schedule()
    }

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(apply)
    }
    const onScroll = () => schedule()
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const rect = el.getBoundingClientRect()
      pointerX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2
      pointerY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2
      schedule()
    }
    const onPointerLeave = () => {
      pointerX = 0
      pointerY = 0
      schedule()
    }

    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointermove', onPointerMove, { passive: true })
    el.addEventListener('pointerleave', onPointerLeave)
    return () => {
      window.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
      if (raf) window.cancelAnimationFrame(raf)
      for (const layer of layers) layer.style.transform = ''
    }
  }, [ref, strength])
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
