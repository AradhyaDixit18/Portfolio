(() => {
  const vertex = `
    attribute vec2 point;
    void main() { gl_Position = vec4(point, 0.0, 1.0); }
  `
  const fragment = `
    precision mediump float;
    uniform vec2 size;
    uniform float time;
    uniform vec3 tint;
    uniform vec3 deep;
    uniform vec3 ink;
    uniform vec3 wake[8];

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1,311.7))) * 4375.7);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                 mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / size;
      vec2 aspect = vec2(size.x / size.y, 1.);
      vec2 p = (uv - .5) * aspect;
      for (int i = 0; i < 8; i++) {
        vec2 d = p - (wake[i].xy - .5) * aspect;
        float power = exp(-8.0 * dot(d,d)) * wake[i].z;
        p += vec2(-d.y, d.x) * power * 1.55;
      }
      float phase = time * .18;
      vec2 current = vec2(noise(p*2.4 + phase), noise(p*2.7 - phase + 6.));
      vec2 flow = p + (current-.5)*.52;
      float curve = abs(flow.y + .17*sin(flow.x*3.6+phase) + .075*cos(flow.x*6.4-phase));
      float envelope = exp(-curve*9. - abs(p.x)*.7);
      float filament = pow(.5+.5*cos(curve*63. + noise(flow*5.)*4.), 4.) * envelope;
      float halo = exp(-curve*4.3 - abs(p.x)*1.35);
      vec3 color = mix(ink, deep, clamp(halo*.88,0.,1.));
      color += tint * (filament*.62 + envelope*.23);
      color += tint * max(0.,noise(gl_FragCoord.xy)*.073-.041);
      gl_FragColor = vec4(color,1.);
    }
  `

  function mount(field) {
    const canvas = field.querySelector('canvas')
    const button = field.querySelector('[data-fluid-toggle]')
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) return

    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const point = gl.getAttribLocation(program, 'point')
    gl.enableVertexAttribArray(point)
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0)

    const uniform = name => gl.getUniformLocation(program, name)
    const size = uniform('size')
    const time = uniform('time')
    const wakeUniform = uniform('wake[0]')
    const palette = field.dataset.fluid === 'studio'
      ? [[.96, .15, .19], [.33, .038, .073], [.047, .027, .047]]
      : [[.34, .48, .93], [.085, .15, .4], [.025, .036, .098]]
    for (const [index, name] of ['tint', 'deep', 'ink'].entries()) {
      gl.uniform3fv(uniform(name), palette[index])
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const wakes = new Float32Array(24)
    let visible = false
    let paused = motion.matches
    let frame = 0
    let previous
    let elapsed = 0
    let activePointer
    let nextWake = 0
    let lastWake = 0

    function draw(timestamp) {
      frame = 0
      const delta = previous ? Math.min((timestamp - previous) / 1000, .06) : 0
      previous = timestamp
      if (!paused) elapsed += delta
      for (let i = 2; i < wakes.length; i += 3) wakes[i] *= Math.exp(-delta * 2.8)
      gl.uniform1f(time, elapsed)
      gl.uniform3fv(wakeUniform, wakes)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!paused && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }

    function update() {
      cancelAnimationFrame(frame)
      previous = undefined
      frame = requestAnimationFrame(draw)
      button.textContent = paused ? 'Play motion' : 'Pause motion'
    }

    function resize() {
      const scale = Math.min(devicePixelRatio, 1.25, 1050 / canvas.clientWidth)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, canvas.width, canvas.height)
      update()
    }

    function stir(x, y, strength) {
      wakes.set([x, y, strength], nextWake * 3)
      nextWake = (nextWake + 1) % 8
    }

    function stirAtPointer(event, strength) {
      const bounds = canvas.getBoundingClientRect()
      stir((event.clientX - bounds.left) / bounds.width, 1 - (event.clientY - bounds.top) / bounds.height, strength)
    }

    const controller = new AbortController()
    const listen = (target, event, handler) => target.addEventListener(event, handler, { signal: controller.signal })
    listen(canvas, 'pointerdown', event => {
      if (paused || event.button !== 0 || activePointer !== undefined) return
      activePointer = event.pointerId
      canvas.setPointerCapture(event.pointerId)
      stirAtPointer(event, 1.15)
    })
    listen(canvas, 'pointermove', event => {
      if (paused || event.pointerId !== activePointer || event.timeStamp - lastWake < 24) return
      lastWake = event.timeStamp
      stirAtPointer(event, .87)
    })
    listen(canvas, 'lostpointercapture', () => { activePointer = undefined })
    listen(canvas, 'keydown', event => {
      if (paused || !['Enter', ' '].includes(event.key)) return
      event.preventDefault()
      stir(.36 + Math.random() * .28, .4 + Math.random() * .2, 1.35)
    })
    listen(button, 'click', () => {
      paused = !paused
      if (paused) wakes.fill(0)
      update()
    })
    listen(motion, 'change', event => {
      paused = event.matches
      wakes.fill(0)
      update()
    })
    listen(document, 'visibilitychange', update)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    const layout = new ResizeObserver(resize)
    const lifetime = new MutationObserver(() => {
      if (!field.isConnected) cleanup()
    })
    function cleanup() {
      controller.abort()
      observer.disconnect()
      layout.disconnect()
      lifetime.disconnect()
      cancelAnimationFrame(frame)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      field.removeAttribute('data-fluid-ready')
      canvas.tabIndex = -1
    }
    listen(canvas, 'webglcontextlost', cleanup)
    layout.observe(canvas)
    observer.observe(field)
    lifetime.observe(document.body, { childList: true, subtree: true })
    field.dataset.fluidReady = 'true'
    canvas.tabIndex = 0
    resize()
  }

  function init() {
    document.querySelectorAll('[data-fluid]:not([data-fluid-ready])').forEach(mount)
  }
  window.initPortfolioFluid = init
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true })
  else init()
})()
