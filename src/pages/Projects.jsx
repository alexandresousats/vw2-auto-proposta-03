import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Footer from '../components/Footer'
import PortfolioGrid from '../components/PortfolioGrid'
import { Accent } from '../components/ui/SectionHeading'
import { projects as fallbackProjects } from '../data/projects'
import { cms } from '../lib/cms'

export default function ProjectsPage() {
  const [projects, setProjects] = useState(fallbackProjects)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    cms.getProjects({ all: true }).then((remote) => {
      if (active) {
        if (remote?.length) setProjects(remote)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-night">
      <main className="pt-36 pb-24 sm:pt-44 sm:pb-32">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.18em] text-white/50 uppercase">Portfólio</p>
            <h1 className="font-display mt-5 text-5xl leading-[0.92] font-semibold tracking-[-0.04em] text-white sm:text-7xl">
              Projetos que <Accent className="text-brand-gradient">movem marcas.</Accent>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/55">
              Identidade, conteúdo, sites e campanhas. Filtre por tipo de trabalho e veja como
              cada projeto foi pensado para vender.
            </p>
          </div>

          {loading && <p className="mt-10 text-sm text-white/40">Carregando projetos...</p>}

          <div className="mt-14">
            <PortfolioGrid projects={projects} />
          </div>

          <div className="mt-20 flex flex-col items-center gap-5 rounded-[2rem] border border-edge bg-night-2 px-6 py-14 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Quer um projeto assim <Accent className="text-brand-gradient">para sua marca?</Accent>
            </h2>
            <Link
              to="/#proposta"
              className="btn-h inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-6 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Montar minha proposta
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
