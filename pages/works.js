import Head from 'next/head'
import Image from 'next/image'
import NextLink from 'next/link'
import Script from 'next/script'

const groups = [
  {
    title: 'Interactive & full stack',
    projects: [
      ['inkdrop', 'WebGL Fluid Simulation', 'webgl1.png', 'An interactive fluid simulation built with React and Three.js.'],
      ['walknote', 'NovaFood', 'novafood1.png', 'A full-stack food ordering application.']
    ]
  },
  {
    title: 'Interface design',
    projects: [
      ['pichu2', 'Ebike Design', 'Ebike1.png', 'A website concept for an electric bike.'],
      ['styly', 'VR Web Design', 'VR1.png', 'A virtual reality website concept designed in Figma.']
    ]
  },
  {
    title: 'Web tools',
    projects: [
      ['margelo', 'File Share', 'file-share1.png', 'A MERN-stack file-sharing application.'],
      ['modetokyo', 'To-Do List', 'to-do1.png', 'A React application for managing tasks.'],
      ['amembo', 'Text Utils', 'text-utils1.png', 'A collection of text transformation tools built in React.'],
      ['fourpainters', 'IntelliBot', 'intellibot1.png', 'A responsive chatbot interface built in React.']
    ]
  }
]

export default function Works() {
  return (
    <>
      <Head>
        <title>Selected Projects | Aradhya Dixit</title>
        <meta name="description" content="Explore Aradhya Dixit’s software and interface design projects." />
      </Head>
      <Script src="/portfolio-motion.js" strategy="afterInteractive" />
      <main className="folio folio-library">
        <div className="folio-progress" aria-hidden="true" />
        <header className="folio-nav folio-wrap">
          <NextLink href="/"><a className="folio-brand"><span aria-hidden="true">AD</span> Aradhya Dixit</a></NextLink>
          <nav aria-label="Main navigation">
            <NextLink href="/"><a>Home</a></NextLink>
            <a href="https://github.com/AradhyaDixit18">GitHub</a>
          </nav>
        </header>
        <div className="folio-wrap">
          <h1>Projects<span>.</span></h1>
          {groups.map(group => (
            <section key={group.title} className="folio-section">
              <div className="folio-sectionhead"><h2>{group.title}</h2></div>
              <div className="folio-projects">
                {group.projects.map(([id, title, image, summary]) => (
                  <NextLink key={id} href={`/works/${id}`}>
                    <a className="folio-card" data-tilt-glow data-reveal>
                      <div className="folio-preview">
                        <div className="folio-preview-media" data-parallax="12">
                          <Image src={`/images/works/${image}`} alt="" layout="fill" objectFit="cover" sizes="(max-width: 520px) 100vw, 50vw" />
                        </div>
                      </div>
                      <div className="folio-cardcopy">
                        <h3>{title}</h3><p>{summary}</p>
                      </div>
                    </a>
                  </NextLink>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  )
}
