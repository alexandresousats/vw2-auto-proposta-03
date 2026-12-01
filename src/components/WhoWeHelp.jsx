import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Stethoscope, Store, Building2, Rocket } from 'lucide-react'
import { cms } from '../lib/cms'
import { resolveIcon } from '../lib/icons'
import SectionHeading, { Accent } from './ui/SectionHeading'

const fallbackAudiences = [
  {
    icon: Stethoscope,
    title: 'Saúde e estética',
    description:
      'Clínicas e profissionais que querem agenda cheia de pacientes particulares, com comunicação ética e dentro das regras do conselho.',
  },
  {
    icon: Store,
    title: 'Varejo e marcas próprias',
    description:
      'Lojas e marcas que precisam vender mais no digital, com conteúdo que dá desejo e campanhas que convertem.',
  },
  {
    icon: Building2,
    title: 'Serviços e imobiliário',
    description:
      'Negócios de ticket alto que dependem de contatos qualificados e de um comercial que responde rápido.',
  },
  {
    icon: Rocket,
    title: 'Empresas em expansão',
    description:
      'Quem já vende bem e quer escalar com processo: marca consistente, mídia previsível e CRM organizado.',
  },
]

export default function WhoWeHelp() {
  const [audiences, setAudiences] = useState(fallbackAudiences)

  useEffect(() => {
    let active = true
    cms.getAudiences().then((remote) => {
      if (active && remote?.length) {
        setAudiences(remote.map((a) => ({ ...a, icon: resolveIcon(a.icon, Rocket) })))
      }
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <section id="quem-ajudamos" className="scroll-mt-24 bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="02"
          eyebrow="Para quem"
          title={
            <>
              Feito para negócios que <Accent className="text-brand-gradient">querem escalar.</Accent>
            </>
          }
          aside="Não fazemos post bonito por fazer. Cada peça tem um papel no caminho até a venda."
        />

        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-edge bg-edge sm:grid-cols-2 lg:grid-cols-4">
          {audiences.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.article
                key={item.id || item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="group flex flex-col bg-night p-7 transition-colors hover:bg-night-2 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-edge text-brand transition group-hover:bg-brand-gradient group-hover:text-white">
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                  <span className="font-display text-sm text-white/30">0{index + 1}</span>
                </div>
                <h3 className="font-display mt-10 text-xl font-semibold tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{item.description}</p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
