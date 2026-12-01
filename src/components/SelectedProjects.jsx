import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { projects as fallbackProjects } from '../data/projects'
import { cms } from '../lib/cms'
import PortfolioGrid from './PortfolioGrid'
import SectionHeading, { Accent } from './ui/SectionHeading'

export default function SelectedProjects() {
  const [projects, setProjects] = useState(fallbackProjects)

  useEffect(() => {
    let active = true
    cms.getProjects().then((remote) => {
      if (active && remote?.length) setProjects(remote)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <section id="projetos" className="scroll-mt-24 bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="01"
          eyebrow="Portfólio"
          title={
            <>
              Trabalho que <Accent className="text-brand-gradient">fala por nós.</Accent>
            </>
          }
          aside={
            <>
              Marcas, campanhas e conteúdos que criamos para negócios que queriam ser lembrados
              e escolhidos.
            </>
          }
        />

        <div className="mt-12">
          <PortfolioGrid projects={projects} limit={7} />
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to="/projetos"
            className="btn-h inline-flex items-center gap-1.5 rounded-full border border-edge px-6 text-sm font-medium text-white transition hover:bg-white/5"
          >
            Ver portfólio completo
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
