import { useEffect } from 'react'
import Head from 'next/head'
import Image from 'next/image'
import NextLink from 'next/link'
import Script from 'next/script'
import dynamic from 'next/dynamic'

const PortfolioCompanion = dynamic(() => import('../components/portfolio-companion'), {
  ssr: false,
  loading: () => <div className="dog-scene dog-loading">Loading the voxel dog…</div>
})
const email = { service: 'service_velto_gmail', template: 'template_portfolio', publicKey: '_Gs-_QHYOo5DSi4P7' }

const projects = [
  {
    href: '/works/inkdrop',
    image: '/images/works/webgl1.png',
    alt: 'Color flowing across the WebGL simulation',
    title: 'WebGL Fluid Simulation',
    category: 'Graphics programming',
    description: 'An interactive browser experiment in fluid motion using React and Three.js.'
  },
  {
    href: '/works/walknote',
    image: '/images/works/novafood1.png',
    alt: 'NovaFood ordering interface',
    title: 'NovaFood',
    category: 'Full-stack web',
    description: 'A food-ordering application that takes customers from browsing to checkout.'
  }
]

export default function Home() {
  useEffect(() => { window.initPortfolioFluid?.() }, [])

  return (
    <>
      <Head>
        <title>Aradhya Dixit | Software Engineer</title>
        <meta name="theme-color" content="#10101b" />
        <meta name="description" content="Software engineer building web applications, mobile interfaces, and applied AI tools. Explore selected projects and experience." key="description" />
      </Head>
      <Script src="/fluid-field.js" strategy="afterInteractive" />
      <Script src="/portfolio-motion.js" strategy="afterInteractive" />
      {email.service && <Script src="/portfolio-mail.js" strategy="afterInteractive" />}
      <main id="content" className="folio folio-immersive">
        <div className="immersive-backdrop" data-fluid="personal" aria-hidden="true"><canvas /></div>
        <div className="folio-progress" aria-hidden="true" />
        <a href="#main-content" className="folio-skip">Skip to content</a>
        <header className="folio-nav folio-wrap">
          <NextLink href="/"><a className="folio-brand"><span aria-hidden="true">AD</span> Aradhya Dixit</a></NextLink>
          <nav aria-label="Main navigation" data-section-nav>
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <div id="main-content">
          <section className="cinematic-track" aria-labelledby="intro" data-cinematic>
            <div className="cinematic-stage folio-wrap" data-cinematic-stage data-parallax-scene>
              <div className="scene-horizon" data-parallax="-28" aria-hidden="true" />
              <div className="scene-copy folio-intro">
              <p className="folio-kicker">Software engineer · Kanpur, India</p>
              <h1 id="intro">Aradhya<br />Dixit<span>.</span></h1>
              <p className="folio-lede">I build web applications, mobile interfaces, and applied AI tools.</p>
              <div className="folio-actions">
                <a className="folio-button" href="#work">Explore my work</a>
                <a className="folio-textlink" href="#contact">Get in touch</a>
              </div>
              </div>
              <div className="scene-art"><PortfolioCompanion /></div>
              <div className="scene-toolbar">
                <nav className="scene-chapters" aria-label="Intro animation chapters">
                  <button type="button" data-scene-step>Intro</button>
                  <button type="button" data-scene-step>Orbit</button>
                  <button type="button" data-scene-step>Final view</button>
                </nav>
                <div className="scene-captions">
                  <p>Scroll to move through the scene.</p>
                  <p>Drag the voxel dog to change your view.</p>
                  <p>Explore the projects below.</p>
                </div>
                <button className="scene-motion" type="button" data-motion-toggle>Pause motion</button>
              </div>
            </div>
          </section>

          <div className="folio-wrap">
          <section id="work" className="folio-section" data-reveal>
            <div className="folio-sectionhead">
              <h2>Selected work</h2>
              <NextLink href="/works"><a className="folio-textlink">All projects</a></NextLink>
            </div>
            <div className="folio-projects">
              {projects.map(project => (
                <NextLink key={project.href} href={project.href}>
                  <a className="folio-card" data-tilt-glow data-reveal>
                    <div className="folio-preview">
                      <div className="folio-preview-media" data-parallax="12">
                        <Image src={project.image} alt={project.alt} layout="fill" objectFit="cover" sizes="(max-width: 520px) 100vw, 50vw" />
                      </div>
                    </div>
                    <div className="folio-cardcopy">
                      <p className="folio-kicker">{project.category}</p>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                    </div>
                  </a>
                </NextLink>
              ))}
            </div>
          </section>

          <section id="experience" className="folio-section folio-history" data-reveal>
            <h2>Experience</h2>
            <div className="folio-timeline">
              <article data-reveal>
                <time dateTime="2026-07">Jul 2026</time>
                <div>
                  <h3>Full Stack Web Developer · Sirak Studios</h3>
                  <p>Joined remotely in a part-time role through Grow Your Staff / Acube Business and Technologies Solutions Pvt. Ltd.</p>
                </div>
              </article>
              <article data-reveal>
                <time dateTime="2023">Since 2023</time>
                <div><h3>Freelance development</h3><p>Independent software development work.</p></div>
              </article>
              <article data-reveal>
                <time dateTime="2022">From 2022</time>
                <div><h3>Indian Institute of Information Technology, Gwalior</h3><p>Bachelor’s studies in information technology.</p></div>
              </article>
            </div>
          </section>

          <section id="contact" className="folio-section folio-contact" data-reveal>
            <div>
              <p className="folio-kicker">Contact</p>
              <h2>Let’s talk about your project.</h2>
              <a className="folio-textlink" href="mailto:sparkstudios763@gmail.com?subject=Inquiry%20for%20Aradhya%20Dixit">Send an email</a>
            </div>
            <form method="post" data-portfolio-contact="Aradhya Dixit portfolio"
              data-email-service={email.service} data-email-template={email.template} data-email-public-key={email.publicKey}>
              <label htmlFor="contact-name">Name</label>
              <input id="contact-name" name="name" autoComplete="name" maxLength={100} required />
              <label htmlFor="contact-email">Email</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={200} required />
              <label htmlFor="contact-type">Topic</label>
              <select id="contact-type" name="projectType"><option>Project inquiry</option><option>Collaboration</option><option>Other</option></select>
              <label htmlFor="contact-message">Message</label>
              <textarea id="contact-message" name="message" rows={4} maxLength={5000} required />
              <div hidden><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
              <button className="folio-button" type="submit" data-email-submit disabled>Send message</button>
              <p role="status" aria-live="polite" />
            </form>
          </section>
          </div>
        </div>

        <footer className="folio-footer folio-wrap">
          <span>Aradhya Dixit</span>
          <span>Outside code · Art, drums, design, and books</span>
          <a href="https://github.com/AradhyaDixit18">GitHub</a>
          <a href="https://velto-studio-portfolio.simplejuice9.chatgpt.site/">Velto Studios</a>
        </footer>
      </main>
    </>
  )
}
