import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { mountPortfolioWorld } from '../public/portfolio-world.mjs'

const stops = [
  { label: 'Projects', href: '#work', description: 'Explore web applications, interface design, and graphics experiments.' },
  { label: 'Experience', href: '#experience', description: 'See the engineering roles and studies behind the portfolio.' },
  { label: 'Contact', href: '#contact', description: 'Get in touch about a project or collaboration.' }
]

export default function PortfolioCompanion() {
  const root = useRef(null)
  useEffect(() => mountPortfolioWorld(THREE, root.current, async () => {
    const { scene } = await new GLTFLoader().loadAsync('/dog.glb')
    return scene
  }), [])

  return (
    <figure ref={root} className="portfolio-world" data-world="personal">
      <div className="world-stage" data-world-stage tabIndex={-1} role="group"
        aria-label="Interactive 3D workspace" aria-describedby="personal-world-help" />
      <figcaption className="world-controls">
        <p id="personal-world-help" className="world-help">Drag to look around. Use WASD or arrow keys, 1–3 to select, Enter to open.</p>
        <div className="world-stops">
          {stops.map(stop => (
            <a key={stop.href} href={stop.href} data-world-stop data-description={stop.description}>{stop.label}</a>
          ))}
          <button type="button" data-world-reset>Reset view</button>
        </div>
        <div className="world-selection">
          <p data-world-description aria-live="polite" />
          <a data-world-destination hidden />
        </div>
      </figcaption>
    </figure>
  )
}
