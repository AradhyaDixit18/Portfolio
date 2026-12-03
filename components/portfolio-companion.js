import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'

const initialYaw = -.48

export default function PortfolioCompanion() {
  const stage = useRef(null)
  const pose = useRef({ yaw: initialYaw, pitch: 0, paused: false, action: 0, reset: 0 })
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = stage.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setFailed(true)
      return
    }
    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.domElement.setAttribute('aria-hidden', 'true')
    element.append(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(33, 1, .1, 70)
    camera.position.set(0, 2.65, 7.8)
    camera.lookAt(0, 1, 0)
    scene.add(new THREE.HemisphereLight(0xfff2df, 0x544481, 1.35))
    const keyLight = new THREE.DirectionalLight(0xffe0b4, 1.25)
    keyLight.position.set(-3, 5, 4)
    scene.add(keyLight)
    const fill = new THREE.DirectionalLight(0xb1a2ff, .7)
    fill.position.set(3, 2, -4)
    scene.add(fill)

    const animal = new THREE.Group()
    scene.add(animal)
    animal.rotation.y = initialYaw
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.2, 48),
      new THREE.MeshBasicMaterial({ color: 0x5b407a, transparent: true, opacity: .13 })
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.scale.set(1.45, .83, 1)
    scene.add(shadow)

    const state = pose.current
    const track = element.closest('[data-cinematic]')
    let live = true
    let model
    let frame = 0
    let visible = true
    let last = 0
    let time = 0
    let scrollPose = Number(track?.style.getPropertyValue('--scene-progress')) || 0
    let pointer = null
    let gazeX = 0
    let gazeY = 0
    let handledAction = 0
    let handledReset = 0
    let bounceStart = -10

    function draw(stamp) {
      frame = 0
      const delta = last ? Math.min(.05, (stamp - last) / 1000) : 0
      last = stamp
      const animated = !motion.matches && !state.paused
      if (animated) time += delta
      if (handledReset !== state.reset) {
        handledReset = state.reset
        gazeX = gazeY = 0
      }
      if (handledAction !== state.action) {
        handledAction = state.action
        bounceStart = time
      }
      const blend = animated ? 1 - Math.exp(-delta * 15) : 1
      const bounce = Math.max(0, 1 - (time - bounceStart) / .65)
      animal.position.y = animated ? .055 * (1 + Math.sin(time * 2)) + Math.sin(bounce * Math.PI) * .43 : 0
      const orbit = animated ? scrollPose : 0
      animal.rotation.y = THREE.MathUtils.lerp(animal.rotation.y, state.yaw + orbit * Math.PI * 1.66 + (animated ? gazeX * .21 + Math.sin(time * .7) * .11 : 0), blend)
      animal.rotation.x = THREE.MathUtils.lerp(animal.rotation.x, state.pitch + Math.sin(orbit * Math.PI) * .18 + (animated ? gazeY * .08 : 0), blend)
      animal.scale.setScalar(1 + Math.sin(orbit * Math.PI) * .16)
      shadow.material.opacity = .13 - animal.position.y * .09
      renderer.render(scene, camera)
      if (animated && visible && !document.hidden && model) requestDraw()
    }

    function requestDraw() {
      if (!frame && live) frame = requestAnimationFrame(draw)
    }

    function resize() {
      const width = element.clientWidth, height = element.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.zoom = Math.min(1.1, camera.aspect * .97)
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      requestDraw()
    }

    function disposeModel(object) {
      const textures = new Set()
      object.traverse(child => {
        if (!child.isMesh) return
        child.geometry.dispose()
        for (const material of [].concat(child.material)) {
          Object.values(material).filter(value => value?.isTexture).forEach(texture => textures.add(texture))
          material.dispose()
        }
      })
      textures.forEach(texture => texture.dispose())
    }

    const abort = new AbortController()
    const listen = (node, event, handler) => node.addEventListener(event, handler, { signal: abort.signal })
    listen(document, 'portfolio-motion', event => {
      state.paused = event.detail
      setPaused(event.detail)
      requestDraw()
    })
    state.paused = motion.matches || document.documentElement.hasAttribute('data-motion-off')
    setPaused(state.paused)
    listen(document, 'visibilitychange', () => {
      last = 0
      requestDraw()
    })
    listen(element, 'pointerdown', event => {
      if (!model || pointer || event.button !== 0) return
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY }
      element.setPointerCapture(event.pointerId)
    })
    listen(element, 'pointermove', event => {
      if (pointer?.id === event.pointerId) {
        state.yaw += (event.clientX - pointer.x) * .012
        state.pitch = THREE.MathUtils.clamp(state.pitch + (event.clientY - pointer.y) * .007, -.38, .38)
        pointer.x = event.clientX
        pointer.y = event.clientY
      } else if (event.pointerType === 'mouse') {
        const bounds = element.getBoundingClientRect()
        gazeX = ((event.clientX - bounds.left) / bounds.width - .5) * 2
        gazeY = ((event.clientY - bounds.top) / bounds.height - .5) * 2
      }
      requestDraw()
    })
    listen(element, 'lostpointercapture', () => { pointer = null })
    listen(element, 'pointerleave', () => { gazeX = gazeY = 0 })
    listen(element, 'keydown', event => {
      const steps = { ArrowLeft: [-.19, 0], ArrowRight: [.19, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }
      if (!steps[event.key]) return
      event.preventDefault()
      const [yaw, pitch] = steps[event.key]
      state.yaw += yaw
      state.pitch = THREE.MathUtils.clamp(state.pitch + pitch, -.38, .38)
      requestDraw()
    })
    listen(element, 'posechange', requestDraw)
    if (track) listen(track, 'portfolio-scene', event => {
      scrollPose = event.detail
      requestDraw()
    })
    listen(renderer.domElement, 'webglcontextlost', () => setFailed(true))
    const observer = new ResizeObserver(resize)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      last = 0
      if (visible) requestDraw()
    })
    observer.observe(element)
    visibility.observe(element)
    new GLTFLoader().load('/dog.glb', gltf => {
      if (!live) {
        disposeModel(gltf.scene)
        return
      }
      model = gltf.scene
      const bounds = new THREE.Box3().setFromObject(model)
      const center = bounds.getCenter(new THREE.Vector3())
      const size = bounds.getSize(new THREE.Vector3())
      const scale = 4.35 / Math.max(size.x, size.y, size.z)
      model.scale.setScalar(scale)
      model.position.set(-center.x * scale, -bounds.min.y * scale + .045, -center.z * scale)
      animal.add(model)
      setReady(true)
      requestDraw()
    }, undefined, () => { if (live) setFailed(true) })
    resize()
    return () => {
      live = false
      abort.abort()
      observer.disconnect()
      visibility.disconnect()
      cancelAnimationFrame(frame)
      if (model) disposeModel(model)
      shadow.geometry.dispose()
      shadow.material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  function changePose(change) {
    Object.assign(pose.current, change)
    stage.current.dispatchEvent(new Event('posechange'))
  }

  return (
    <figure className="dog-scene" data-tilt-glow data-parallax-scene>
      <div className="dog-grid" aria-hidden="true" data-parallax="-25" />
      <div className="dog-orbit" aria-hidden="true" data-parallax="38" />
      <div className="dog-stage" ref={stage} tabIndex={ready && !failed ? 0 : -1}
        role="group" aria-label="3D model of a voxel dog. Use arrow keys to rotate or tilt it." />
      <figcaption>
        <div><strong>My voxel dog</strong><span>{failed ? '3D preview unavailable' : ready ? 'Drag or use the arrow keys to look around' : 'Loading the 3D model'}</span></div>
        {ready && !failed && <div className="dog-controls">
          <button type="button" disabled={paused} onClick={() => changePose({ action: pose.current.action + 1 })}>Jump</button>
          <button type="button" onClick={() => changePose({ yaw: initialYaw, pitch: 0, reset: pose.current.reset + 1 })}>Reset</button>
        </div>}
      </figcaption>
    </figure>
  )
}
