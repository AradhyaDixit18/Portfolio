(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
  let observed = []
  let layers = []
  let links = []
  let progress = -1
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.dataset.entered = ''
      reveal.unobserve(entry.target)
    }
  }, { threshold: .1 })

  function scan() {
    for (const element of observed) if (!element.isConnected) reveal.unobserve(element)
    observed = Array.from(document.querySelectorAll('[data-reveal]:not([data-entered])'))
    observed.forEach(element => reveal.observe(element))
    layers = Array.from(document.querySelectorAll('[data-parallax]'), element => ({
      element,
      anchor: element.closest('[data-parallax-scene]') || element.parentElement,
      amplitude: Number(element.dataset.parallax) || 0
    }))
    links = Array.from(document.querySelectorAll('[data-section-nav] a[href^="#"]'), link => ({
      link, section: document.getElementById(link.hash.slice(1))
    })).filter(({ section }) => section)
    queue()
  }

  let frame = 0
  let pointer = null
  let previous = null
  function update() {
    frame = 0
    const target = pointer && finePointer.matches && !reduced.matches
      ? document.elementFromPoint(pointer.x, pointer.y)?.closest('[data-tilt-glow]')
      : null
    const bounds = target?.getBoundingClientRect()
    const viewportHeight = window.innerHeight || 1
    const distance = Math.min(1, window.innerWidth / 900)
    const shifts = layers.map(({ anchor, amplitude }) => {
      if (reduced.matches) return 0
      const rect = anchor.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > viewportHeight) return null
      const fraction = (viewportHeight - rect.top) / (viewportHeight + rect.height)
      return Math.round((fraction * 2 - 1) * amplitude * distance * 10) / 10
    })
    const activeLink = links.filter(({ section }) => section.getBoundingClientRect().top <= viewportHeight * .39).at(-1)?.link
    const scroll = document.scrollingElement
    const range = scroll.scrollHeight - scroll.clientHeight
    const nextProgress = range > 0 ? Math.min(1, Math.max(0, scroll.scrollTop / range)) : 0
    if (previous && (previous !== target || reduced.matches)) {
      for (const property of ['--glow-x', '--glow-y', '--tilt-x', '--tilt-y']) previous.style.removeProperty(property)
    }
    previous = target
    if (target && bounds.width && bounds.height) {
      const x = Math.max(0, Math.min(1, (pointer.x - bounds.left) / bounds.width))
      const y = Math.max(0, Math.min(1, (pointer.y - bounds.top) / bounds.height))
      target.style.setProperty('--glow-x', x * 100 + '%')
      target.style.setProperty('--glow-y', y * 100 + '%')
      target.style.setProperty('--tilt-x', (.5 - y) * 4 + 'deg')
      target.style.setProperty('--tilt-y', (x - .5) * 6 + 'deg')
    }
    layers.forEach(({ element }, index) => {
      if (shifts[index] === null) return
      const offset = shifts[index] + 'px'
      if (element.style.getPropertyValue('--parallax-y') !== offset) element.style.setProperty('--parallax-y', offset)
    })
    links.forEach(({ link }) => {
      if (link === activeLink) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    if (nextProgress !== progress) {
      progress = nextProgress
      document.documentElement.style.setProperty('--page-progress', progress)
    }
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    pointer = { x: event.clientX, y: event.clientY }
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
  finePointer.addEventListener('change', queue)
  function initialize() {
    scan()
    queue()
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true })
  else initialize()
})()
