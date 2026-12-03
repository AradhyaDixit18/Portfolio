export function mountPortfolioWorld(THREE, root, loadDog) {
  const stage = root.querySelector('[data-world-stage]')
  const tabs = [...root.querySelectorAll('[data-world-stop]')]
  const destination = root.querySelector('[data-world-destination]')
  const description = root.querySelector('[data-world-description]')
  const reset = root.querySelector('[data-world-reset]')
  if (!stage || stage.querySelector('canvas')) return

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    return
  }

  const isStudio = root.dataset.world === 'studio'
  const colors = isStudio
    ? { accent: 0xff536e, bright: 0xffa29d, ground: 0x362135, hull: 0x4a293a, cool: 0x8cd6ea, light: 0xffc4bc }
    : { accent: 0xb38bff, bright: 0xe5c7ff, ground: 0x30264e, hull: 0x433360, cool: 0x69e0d1, light: 0xffecd7 }
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(37, 1, .1, 70)
  const world = new THREE.Group()
  scene.add(world)
  renderer.outputEncoding = THREE.sRGBEncoding
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  stage.append(renderer.domElement)
  scene.add(new THREE.HemisphereLight(colors.light, 0x514674, 1.2))
  const key = new THREE.DirectionalLight(colors.light, .8)
  key.position.set(-3, 7, 4)
  scene.add(key)
  const rim = new THREE.PointLight(colors.accent, 1.38, 19)
  rim.position.set(3, 4, -4)
  scene.add(rim)

  function mesh(parent, geometry, color, x, y, z, glow = false) {
    const material = glow ? new THREE.MeshBasicMaterial({ color })
      : new THREE.MeshStandardMaterial({ color, roughness: .73, metalness: .12 })
    const object = new THREE.Mesh(geometry, material)
    object.position.set(x, y, z)
    parent.add(object)
    return object
  }
  const box = (parent, w, h, d, color, x = 0, y = 0, z = 0, glow) =>
    mesh(parent, new THREE.BoxGeometry(w, h, d), color, x, y, z, glow)
  function platform(parent, radius, y, color) {
    mesh(parent, new THREE.CylinderGeometry(radius, radius * .89, .35, isStudio ? 6 : 18), color, 0, y, 0)
    mesh(parent, new THREE.CylinderGeometry(radius * .87, radius * .87, .025, isStudio ? 6 : 30), colors.hull, 0, y + .187, 0)
  }

  const hub = new THREE.Group()
  world.add(hub)
  platform(hub, 2.52, -.14, colors.ground)
  const ring = mesh(hub, new THREE.TorusGeometry(2.31, .018, 6, 72), colors.accent, 0, .062, 0, true)
  ring.rotation.x = Math.PI / 2
  const actor = new THREE.Group()
  actor.position.y = .12
  hub.add(actor)

  function robot() {
    box(actor, 1.12, .72, .58, colors.accent, 0, .93)
    box(actor, 1.44, .96, .8, 0xf1a4ab, 0, 1.84)
    box(actor, 1.12, .57, .04, 0x220f20, 0, 1.84, .41)
    const eyes = [-.22, .22].map(x => box(actor, .14, .13, .03, colors.light, x, 1.88, .44, true))
    box(actor, .23, .23, .035, colors.light, 0, .96, .31, true).rotation.z = Math.PI / 4
    box(actor, .078, .3, .078, colors.hull, 0, 2.44)
    mesh(actor, new THREE.IcosahedronGeometry(.125, 0), colors.bright, 0, 2.62, 0, true)
    for (const sign of [-1, 1]) {
      box(actor, .25, .68, .4, 0xca6686, sign * .74, .91).rotation.z = sign * .12
      box(actor, .38, .38, .46, 0xdb7e93, sign * .31, .34)
    }
    return eyes
  }
  const eyes = isStudio ? robot() : []

  const positions = [[-3.65, -.12, .48], [3.53, .04, -.4], [.1, -.22, 3.12]]
  const stations = tabs.map((tab, index) => {
    const group = new THREE.Group()
    group.position.set(...positions[index])
    world.add(group)
    platform(group, 1.13, .03, colors.ground)
    const light = mesh(group, new THREE.TorusGeometry(.91, .029, 6, 36), colors.bright, 0, .23, 0, true)
    light.rotation.x = Math.PI / 2
    const exhibit = new THREE.Group()
    exhibit.position.y = .24
    group.add(exhibit)
    if (index === 0) {
      if (isStudio) {
        box(exhibit, .96, .23, .94, colors.hull, 0, .14)
        box(exhibit, .59, .23, .59, colors.accent, 0, .36)
        for (const sign of [-1, 1]) {
          for (const offset of [-.26, 0, .26]) {
            box(exhibit, .22, .035, .055, colors.cool, sign * .52, .275, offset, true)
            box(exhibit, .055, .035, .22, colors.cool, offset, .275, sign * .52, true)
          }
        }
      } else {
        box(exhibit, 1.19, .79, .16, colors.hull, 0, .63)
        box(exhibit, 1.05, .62, .025, 0x17142f, 0, .63, .089)
        for (let i = 0; i < 4; i++) box(exhibit, .55 - i * .08, .028, .015, i % 2 ? colors.cool : colors.accent, -.09, .47 + i * .1, .108, true)
        box(exhibit, .38, .12, .36, colors.accent, 0, .12)
      }
    } else if (index === 1) {
      for (let level = 0; level < 3; level++) {
        const tile = box(exhibit, isStudio ? .94 : .78, .21, isStudio ? .72 : .56, level % 2 ? colors.accent : colors.hull, 0, .16 + level * .27)
        tile.rotation.y = .17 + level * .23
        box(exhibit, .14, .048, .055, colors.cool, .12, .16 + level * .27, .36, true)
      }
    } else {
      const packet = box(exhibit, 1.07, .63, .16, colors.accent, 0, .53)
      packet.rotation.z = -.1
      box(exhibit, .65, .025, .025, colors.light, -.01, .6, .09, true)
      box(exhibit, .4, .025, .025, colors.light, -.13, .44, .09, true)
    }

    const label = document.createElement('canvas')
    label.width = 384
    label.height = 92
    const paint = label.getContext('2d')
    paint.fillStyle = isStudio ? '#30141f' : '#201632'
    paint.fillRect(9, 12, 366, 68)
    paint.strokeStyle = isStudio ? '#ff8ca6' : '#cbb0ff'
    paint.lineWidth = 4
    paint.strokeRect(9, 12, 366, 68)
    paint.fillStyle = '#fcf1ff'
    paint.font = '650 45px system-ui, sans-serif'
    paint.textAlign = 'center'
    paint.textBaseline = 'middle'
    paint.fillText((index + 1) + '   ' + tab.textContent.trim(), 192, 47)
    const texture = new THREE.CanvasTexture(label)
    texture.encoding = THREE.sRGBEncoding
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }))
    sign.scale.set(2.48, .6, 1)
    sign.position.set(0, 1.77, 0)
    sign.renderOrder = 3
    group.add(sign)
    const hit = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 6), new THREE.MeshBasicMaterial({ visible: false }))
    hit.position.y = .65
    group.add(hit)
    const points = [new THREE.Vector3(0, -.06, 0), group.position.clone().setY(-.06)]
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: colors.accent, transparent: true, opacity: .56 })))
    return { group, exhibit, light, sign, hit }
  })

  const stars = new Float32Array(126 * 3)
  for (let i = 0; i < stars.length; i += 3) {
    stars[i] = Math.sin(i * 52.3) * 8
    stars[i + 1] = Math.sin(i * 13.1) * 4
    stars[i + 2] = Math.cos(i * 19.7) * 8
  }
  const starGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(stars, 3))
  world.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: colors.bright, size: .038, opacity: .63, transparent: true })))

  const defaultYaw = .27
  let yaw = defaultYaw, pitch = .58, zoom = 0, phase = 0, selected = -1, hovered = -1
  let gazeX = 0, gazeY = 0, renderedYaw = yaw, renderedPitch = pitch, radius = 13.3
  let frame = 0, last = 0, elapsed = 0, pointer, disposed = false, visible = true
  const cameraTarget = new THREE.Vector3()
  const desiredTarget = new THREE.Vector3()
  const track = root.closest('[data-cinematic]')
  phase = Number(track?.style.getPropertyValue('--scene-progress')) || 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const isPaused = () => reduced.matches || document.documentElement.hasAttribute('data-motion-off')
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  const targets = stations.flatMap(station => [station.hit, station.sign])

  function choose(index) {
    selected = index
    const link = tabs[index]
    tabs.forEach((tab, item) => {
      if (item === index) tab.setAttribute('aria-current', 'true')
      else tab.removeAttribute('aria-current')
    })
    if (link) destination.href = link.href
    destination.hidden = !link
    if (link) destination.textContent = 'Open ' + link.textContent.trim()
    description.textContent = link ? link.dataset.description : ''
    if (link) root.dataset.worldSelection = link.textContent.trim()
    else delete root.dataset.worldSelection
    requestDraw()
  }

  function draw(timestamp) {
    frame = 0
    if (disposed) return
    const delta = last ? Math.min(.05, (timestamp - last) / 1000) : .016
    last = timestamp
    const moving = !isPaused()
    if (moving) elapsed += delta
    const amount = moving ? 1 - Math.exp(-delta * 9) : 1
    const focus = stations[selected]
    if (focus) desiredTarget.copy(focus.group.position).multiplyScalar(.69).setY(.54)
    else desiredTarget.set(0, .44, .45)
    cameraTarget.lerp(desiredTarget, amount)
    renderedYaw = THREE.MathUtils.lerp(renderedYaw, yaw + (moving ? (focus ? .2 : 1.58) * phase + gazeX * .13 : 0), amount)
    renderedPitch = THREE.MathUtils.lerp(renderedPitch, pitch + (moving ? gazeY * .09 : 0), amount)
    radius = THREE.MathUtils.lerp(radius, (focus ? 9.5 : 13.3) + zoom, amount)
    const flat = radius * Math.cos(renderedPitch)
    camera.position.set(cameraTarget.x + Math.sin(renderedYaw) * flat, cameraTarget.y + Math.sin(renderedPitch) * radius, cameraTarget.z + Math.cos(renderedYaw) * flat)
    camera.lookAt(cameraTarget)
    actor.rotation.y = moving ? Math.sin(elapsed * .75) * .145 + phase * .4 + gazeX * .18 : 0
    actor.position.y = .12 + (moving ? (isStudio ? .12 + Math.sin(elapsed * 2.05) * .105 : Math.sin(elapsed * 2.05) * .025) : 0)
    for (const eye of eyes) eye.scale.y = moving && elapsed % 5.3 > 5.13 ? .14 : 1
    stations.forEach((station, index) => {
      station.exhibit.rotation.y = moving ? .24 + elapsed * .17 : .24
      station.light.scale.setScalar(index === selected || index === hovered ? 1.12 : 1)
      station.sign.material.opacity = index === selected || index === hovered ? 1 : .82
    })
    renderer.render(scene, camera)
    if (moving && visible && !document.hidden) requestDraw()
  }
  function requestDraw() {
    if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function resize() {
    const { clientWidth, clientHeight } = stage
    if (!clientWidth || !clientHeight) return
    camera.aspect = clientWidth / clientHeight
    camera.zoom = Math.max(.52, Math.min(2.1, camera.aspect / 1.52))
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight, false)
    requestDraw()
  }
  function point(event) {
    const rect = stage.getBoundingClientRect()
    mouse.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2)
    raycaster.setFromCamera(mouse, camera)
    const hit = raycaster.intersectObjects(targets, false)[0]?.object
    return stations.findIndex(station => station.hit === hit || station.sign === hit)
  }

  const controller = new AbortController()
  const listen = (node, event, handler) => node.addEventListener(event, handler, { signal: controller.signal })
  listen(stage, 'pointerdown', event => {
    if (pointer || event.button !== 0) return
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, path: 0 }
    stage.setPointerCapture(event.pointerId)
  })
  listen(stage, 'pointermove', event => {
    if (pointer?.id === event.pointerId) {
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y
      pointer.path += Math.abs(dx) + Math.abs(dy)
      if (pointer.path > 4) {
        yaw -= dx * .009
        pitch = THREE.MathUtils.clamp(pitch + dy * .006, .22, 1.13)
        root.dataset.worldDragging = ''
      }
      pointer.x = event.clientX
      pointer.y = event.clientY
    } else if (event.pointerType === 'mouse') {
      hovered = point(event)
      gazeX = THREE.MathUtils.clamp(mouse.x, -1, 1)
      gazeY = THREE.MathUtils.clamp(mouse.y, -1, 1)
      root.toggleAttribute('data-world-hover', hovered >= 0)
    }
    requestDraw()
  })
  listen(stage, 'pointerup', event => {
    if (pointer?.id !== event.pointerId || pointer.path > 6) return
    const hit = point(event)
    if (hit >= 0) choose(hit)
  })
  listen(stage, 'lostpointercapture', () => {
    pointer = null
    delete root.dataset.worldDragging
  })
  listen(stage, 'pointerleave', () => {
    gazeX = gazeY = 0
    hovered = -1
    delete root.dataset.worldHover
    requestDraw()
  })
  function resetView() {
    yaw = defaultYaw
    pitch = .58
    zoom = 0
    choose(-1)
  }
  listen(stage, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const key = event.key.toLowerCase()
    if (key === 'a' || key === 'arrowleft') yaw -= .2
    else if (key === 'd' || key === 'arrowright') yaw += .2
    else if (key === 'w' || key === 'arrowup') zoom = Math.max(-3.2, zoom - .7)
    else if (key === 's' || key === 'arrowdown') zoom = Math.min(7, zoom + .7)
    else if (/^[1-3]$/.test(key)) choose(Number(key) - 1)
    else if (key === 'enter' && selected >= 0) destination.click()
    else if (key === 'escape') resetView()
    else return
    event.preventDefault()
    requestDraw()
  })
  tabs.forEach((tab, index) => listen(tab, 'click', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    choose(index)
  }))
  listen(destination, 'click', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const section = document.getElementById(destination.hash.slice(1))
    if (section) {
      section.tabIndex = -1
      section.focus({ preventScroll: true })
    }
  })
  listen(reset, 'click', resetView)
  if (track) listen(track, 'portfolio-scene', event => { phase = event.detail; requestDraw() })
  listen(document, 'portfolio-motion', requestDraw)
  listen(document, 'visibilitychange', () => { last = 0; requestDraw() })
  listen(renderer.domElement, 'webglcontextlost', () => cleanup())

  const layout = new ResizeObserver(resize)
  layout.observe(stage)
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; requestDraw() })
  viewport.observe(stage)
  root.dataset.worldReady = ''
  stage.tabIndex = 0
  choose(-1)
  resize()

  function dispose(object) {
    const materials = new Set(), geometries = new Set(), textures = new Set()
    object.traverse(child => {
      if (child.geometry) geometries.add(child.geometry)
      for (const material of [].concat(child.material || [])) materials.add(material)
    })
    materials.forEach(material => {
      Object.values(material).filter(value => value?.isTexture).forEach(texture => textures.add(texture))
      material.dispose()
    })
    geometries.forEach(geometry => geometry.dispose())
    textures.forEach(texture => texture.dispose())
  }
  if (loadDog) loadDog().then(model => {
    if (disposed) return dispose(model)
    const bounds = new THREE.Box3().setFromObject(model)
    const center = bounds.getCenter(new THREE.Vector3())
    const scale = 3.5 / Math.max(...bounds.getSize(new THREE.Vector3()).toArray())
    const normalized = new THREE.Group()
    normalized.scale.setScalar(scale)
    normalized.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale)
    normalized.add(model)
    actor.add(normalized)
    requestDraw()
  }).catch(() => {
    if (!disposed) {
      box(actor, 1.25, .78, .22, colors.hull, 0, 1.2)
      box(actor, 1.1, .63, .025, colors.cool, 0, 1.2, .12, true)
      box(actor, 1.72, .14, .96, colors.hull, 0, .67)
    }
  })

  function cleanup() {
    disposed = true
    controller.abort()
    layout.disconnect()
    viewport.disconnect()
    cancelAnimationFrame(frame)
    dispose(scene)
    renderer.dispose()
    renderer.domElement.remove()
    stage.tabIndex = -1
    delete root.dataset.worldReady
  }
  return cleanup
}
