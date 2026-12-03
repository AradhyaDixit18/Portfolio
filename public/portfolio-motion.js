(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let observed = []
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.dataset.entered = ''
      reveal.unobserve(entry.target)
    }
  }, { threshold: .13 })

  function scan() {
    for (const element of observed) if (!element.isConnected) reveal.unobserve(element)
    observed = Array.from(document.querySelectorAll('[data-reveal]:not([data-entered])'))
    observed.forEach(element => reveal.observe(element))
  }

  let frame = 0
  let pointer = null
  let previous = null
  function update() {
    frame = 0
    const target = pointer?.target.closest?.('[data-tilt-glow]')
    if (previous && (previous !== target || reduced.matches)) {
      for (const property of ['--glow-x', '--glow-y', '--tilt-x', '--tilt-y']) previous.style.removeProperty(property)
    }
    previous = target
    if (target && !reduced.matches) {
      const rect = target.getBoundingClientRect()
      const x = Math.max(0, Math.min(1, (pointer.clientX - rect.left) / rect.width))
      const y = Math.max(0, Math.min(1, (pointer.clientY - rect.top) / rect.height))
      target.style.setProperty('--glow-x', x * 100 + '%')
      target.style.setProperty('--glow-y', y * 100 + '%')
      target.style.setProperty('--tilt-x', (.5 - y) * 6 + 'deg')
      target.style.setProperty('--tilt-y', (x - .5) * 8 + 'deg')
    }
    const scroll = document.scrollingElement
    const range = scroll.scrollHeight - scroll.clientHeight
    document.documentElement.style.setProperty('--page-progress', range > 0 ? Math.min(1, Math.max(0, scroll.scrollTop / range)) : 0)
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    pointer = event
    queue()
  }, { passive: true })
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', queue, { passive: true })
  document.addEventListener('pointerout', event => {
    if (event.relatedTarget) return
    pointer = null
    queue()
  })
  reduced.addEventListener('change', queue)
  function initialize() {
    scan()
    queue()
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true })
  else initialize()
})()
