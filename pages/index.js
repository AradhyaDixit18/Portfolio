import { useEffect } from 'react'
import Head from 'next/head'
import Image from 'next/image'
import NextLink from 'next/link'
import Script from 'next/script'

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
        <meta name="description" content="Software engineer building web applications, mobile interfaces, and applied AI tools. Explore selected projects and experience." key="description" />
      </Head>
      <Script src="/fluid-field.js" strategy="afterInteractive" />
      <main id="content" className="folio">
        <a href="#main-content" className="folio-skip">Skip to content</a>
        <header className="folio-nav folio-wrap">
          <NextLink href="/"><a className="folio-brand"><span aria-hidden="true">AD</span> Aradhya Dixit</a></NextLink>
          <nav aria-label="Main navigation">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="https://github.com/AradhyaDixit18">GitHub</a>
          </nav>
        </header>

        <div className="folio-wrap" id="main-content">
          <section className="folio-hero" aria-labelledby="intro">
            <div className="folio-intro">
              <p className="folio-kicker">Software engineer · Kanpur, India</p>
              <h1 id="intro">Aradhya<br />Dixit<span>.</span></h1>
              <p className="folio-lede">I build web applications, mobile interfaces, and applied AI tools.</p>
              <div className="folio-actions">
                <a className="folio-button" href="#work">Explore my work</a>
                <a className="folio-textlink" href="https://velto-studio-portfolio.simplejuice9.chatgpt.site/">Velto Studios</a>
              </div>
            </div>
            <figure className="folio-field" data-fluid="personal">
              <canvas tabIndex={-1} aria-label="Interactive fluid artwork. Press Enter or Space to stir." role="button" />
              <figcaption>
                <div><strong>Fluid study</strong><span className="folio-fluid-hint">Drag to stir the field</span></div>
                <button type="button" data-fluid-toggle>Pause motion</button>
              </figcaption>
            </figure>
          </section>

          <section id="work" className="folio-section">
            <div className="folio-sectionhead">
              <h2>Selected work</h2>
              <NextLink href="/works"><a className="folio-textlink">All projects</a></NextLink>
            </div>
            <div className="folio-projects">
              {projects.map(project => (
                <NextLink key={project.href} href={project.href}>
                  <a className="folio-card">
                    <div className="folio-preview">
                      <Image src={project.image} alt={project.alt} layout="fill" objectFit="cover" sizes="(max-width: 520px) 100vw, 50vw" />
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

          <section id="experience" className="folio-section folio-history">
            <h2>Experience</h2>
            <div className="folio-timeline">
              <article>
                <time dateTime="2026-07">Jul 2026</time>
                <div>
                  <h3>Full Stack Web Developer · Sirak Studios</h3>
                  <p>Joined remotely in a part-time role through Grow Your Staff / Acube Business and Technologies Solutions Pvt. Ltd.</p>
                </div>
              </article>
              <article>
                <time dateTime="2023">Since 2023</time>
                <div><h3>Freelance development</h3><p>Independent software development work.</p></div>
              </article>
              <article>
                <time dateTime="2022">From 2022</time>
                <div><h3>Indian Institute of Information Technology, Gwalior</h3><p>Bachelor’s studies in information technology.</p></div>
              </article>
            </div>
          </section>
        </div>

        <footer className="folio-footer folio-wrap">
          <span>Aradhya Dixit</span>
          <span>Outside code · Art, drums, design, and books</span>
          <a href="https://github.com/AradhyaDixit18">Find me on GitHub</a>
        </footer>
      </main>
    </>
  )
}
