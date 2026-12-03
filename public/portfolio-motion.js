(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
  let observed = []
  let layers = []
  let links = []
  let scene
  let sceneSize
  let pointer = null
  let paused = false
  let progress = -1
  const motionOff = () => paused || reduced.matches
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
    const track = document.querySelector('[data-cinematic]')
    if (track !== scene?.track) {
      sceneSize?.disconnect()
      scene = track ? {
        track,
        stage: track.querySelector('[data-cinematic-stage]'),
        header: document.querySelector('.top, .folio-nav'),
        controls: [...track.querySelectorAll('[data-scene-step]')],
        progress: -1
      } : undefined
      if (scene) {
        track.dataset.sceneReady = ''
        sceneSize = new ResizeObserver(queue)
        sceneSize.observe(scene.stage)
      }
    }
    syncMotionButton()
    queue()
  }

  let frame = 0
  let previous = null
  let activeSection

  function syncMotionButton() {
    const button = document.querySelector('[data-motion-toggle]')
    if (!button) return
    const label = motionOff() ? 'Enable motion' : 'Pause motion'
    if (button.textContent !== label) button.textContent = label
    button.setAttribute('aria-pressed', String(motionOff()))
    button.disabled = reduced.matches
  }

  function sceneBounds() {
    const rect = scene.track.getBoundingClientRect()
    const inset = parseFloat(getComputedStyle(scene.stage).top) || 0
    return { top: rect.top - inset, span: Math.max(1, rect.height - scene.stage.offsetHeight) }
  }

  function update() {
    frame = 0
    const target = pointer && finePointer.matches && !motionOff()
      ? document.elementFromPoint(pointer.x, pointer.y)?.closest('[data-tilt-glow]')
      : null
    const bounds = target?.getBoundingClientRect()
    const viewportHeight = window.innerHeight || 1
    const distance = Math.min(1, window.innerWidth / 900)
    const shifts = layers.map(({ anchor, amplitude }) => {
      if (motionOff()) return 0
      const rect = anchor.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > viewportHeight) return null
      const fraction = (viewportHeight - rect.top) / (viewportHeight + rect.height)
      return Math.round((fraction * 2 - 1) * amplitude * distance * 10) / 10
    })
    const activeLink = links.filter(({ section }) => section.getBoundingClientRect().top <= viewportHeight * .39).at(-1)?.link
    const scroll = document.scrollingElement
    const range = scroll.scrollHeight - scroll.clientHeight
    const nextProgress = range > 0 ? Math.min(1, Math.max(0, scroll.scrollTop / range)) : 0
    const scenePosition = scene && sceneBounds()
    const compact = scene && scene.stage.offsetHeight + (scene.header?.offsetHeight || 0) > viewportHeight + 6
    if (previous && previous !== target) {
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
    if (activeLink !== activeSection) {
      activeSection?.removeAttribute('aria-current')
      activeLink?.setAttribute('aria-current', 'location')
      activeSection = activeLink
    }
    if (nextProgress !== progress) {
      progress = nextProgress
      document.documentElement.style.setProperty('--page-progress', progress)
    }
    if (scenePosition) {
      scene.track.toggleAttribute('data-scene-compact', compact)
      const fraction = Math.max(0, Math.min(1, -scenePosition.top / scenePosition.span))
      const rounded = Math.round(fraction * 1000) / 1000
      if (rounded !== scene.progress) {
        scene.progress = rounded
        const step = Math.round(rounded * (scene.controls.length - 1))
        scene.track.dataset.scenePhase = step
        scene.track.style.setProperty('--scene-progress', rounded)
        scene.track.style.setProperty('--scene-drift', Math.round(rounded * 160) + 'px')
        scene.track.style.setProperty('--scene-turn', Math.round(rounded * 310) + 'deg')
        scene.controls.forEach((button, index) => {
          if (index === step) button.setAttribute('aria-current', 'step')
          else button.removeAttribute('aria-current')
        })
        scene.track.dispatchEvent(new CustomEvent('portfolio-scene', { detail: rounded }))
      }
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
  document.addEventListener('click', event => {
    const control = event.target.closest('[data-scene-step], [data-motion-toggle]')
    if (!control) return
    if (control.matches('[data-motion-toggle]')) {
      paused = !paused
      updateMotion()
    } else if (scene && scene.controls.includes(control)) {
      const bounds = sceneBounds()
      const step = scene.controls.indexOf(control)
      window.scrollTo({
        top: window.scrollY + bounds.top + bounds.span * step / (scene.controls.length - 1),
        behavior: motionOff() ? 'instant' : 'smooth'
      })
    }
  })
  function updateMotion() {
    document.documentElement.toggleAttribute('data-motion-off', motionOff())
    document.dispatchEvent(new CustomEvent('portfolio-motion', { detail: motionOff() }))
    syncMotionButton()
    queue()
  }
  reduced.addEventListener('change', updateMotion)
  finePointer.addEventListener('change', queue)
  function initialize() {
    scan()
    updateMotion()
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true })
  else initialize()
})()
