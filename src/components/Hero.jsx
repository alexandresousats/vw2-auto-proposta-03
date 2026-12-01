import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cms } from '../lib/cms'
import { Markdown } from './Markdown'
import { useCmsContent } from '../hooks/useCmsContent'
import { scrollToAnchor } from '../lib/format'

const fallback = {
  tags: ['Marca', 'Conteúdo', 'Tráfego', 'Vendas'],
  title: 'Marcas que\n\n*crescem*\n\nde verdade.',
  subtitle:
    'Somos a VW2 Digital, agência de crescimento. Marca, conteúdo e tráfego trabalhando juntos para trazer clientes, e não só curtidas.',
  ctaLabel: 'Montar minha proposta',
  ctaLink: '#proposta',
  image: '/hero-team.png?v=3',
  height: 100,
  objectPosition: 'center',
}

// Números de vitrine do hero. Troque pelos dados reais da agência.
const stats = [
  { value: '+120', label: 'marcas atendidas' },
  { value: '4.8x', label: 'retorno médio em mídia' },
  { value: '8 anos', label: 'fazendo marcas crescerem' },
]

function isExternalLink(href) {
  return /^(https?:|mailto:|tel:|wa\.me)/i.test(href || '')
}

async function fetchHero() {
  const remote = await cms.getHero()
  if (!remote?.title) return null
  return {
    tags: remote.tags?.length ? remote.tags : fallback.tags,
    title: remote.title || fallback.title,
    subtitle: remote.subtitle || fallback.subtitle,
    ctaLabel: remote.ctaLabel || fallback.ctaLabel,
    ctaLink: remote.ctaLink || fallback.ctaLink,
    image: remote.image || fallback.image,
    height: remote.height || fallback.height,
    objectPosition: remote.objectPosition || fallback.objectPosition,
  }
}

export default function Hero() {
  const { content } = useCmsContent('vw2:hero', fetchHero, {
    fallback,
    isValid: (data) => Boolean(data?.title),
  })

  const heightVh = Math.min(100, Math.max(70, content?.height || fallback.height))
  const ctaHref = content?.ctaLink || fallback.ctaLink

  return (
    <section
      className="relative isolate flex flex-col overflow-hidden bg-night pt-32 pb-10 sm:pt-36 sm:pb-12"
      style={{ minHeight: `${heightVh}svh` }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
        className="absolute inset-0 -z-10"
      >
        {/* No desktop a foto começa em 25% e funde à esquerda, deixando as pessoas ao lado do título */}
        <img
          src={content?.image || fallback.image}
          alt=""
          className="absolute inset-y-0 right-0 h-full w-full object-cover lg:w-[75%] lg:[mask-image:linear-gradient(to_right,transparent,black_35%)]"
          style={{ objectPosition: content?.objectPosition || fallback.objectPosition }}
        />
        {/* Camadas para leitura do texto */}
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/60 to-transparent lg:via-night/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-night/50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(124,58,237,0.35),transparent_55%),radial-gradient(ellipse_at_95%_85%,rgba(8,145,178,0.3),transparent_50%)] mix-blend-screen" />
        <div className="grain absolute inset-0" />
      </motion.div>

      <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-end px-4 sm:px-6 lg:px-8">
        {content ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl"
          >
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-night/40 py-1.5 pr-4 pl-2 text-xs text-white/80 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-gradient opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-gradient" />
              </span>
              Agência de crescimento · Agenda aberta
            </p>

            <h1 className="mt-7">
              <Markdown content={content.title} className="hero-md" />
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75">
              {content.subtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href={ctaHref}
                onClick={(e) => scrollToAnchor(e, ctaHref)}
                target={isExternalLink(ctaHref) ? '_blank' : undefined}
                rel={isExternalLink(ctaHref) ? 'noreferrer' : undefined}
                className="group inline-flex h-14 items-center gap-2 rounded-full bg-brand-gradient px-7 text-base font-semibold text-white shadow-lg shadow-accent-purple/25 transition hover:brightness-110"
              >
                {content.ctaLabel}
                <ArrowUpRight
                  size={18}
                  strokeWidth={2.25}
                  className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              <a
                href="#projetos"
                onClick={(e) => scrollToAnchor(e, '#projetos')}
                className="inline-flex h-14 items-center gap-2 rounded-full border border-white/20 bg-night/30 px-7 text-base font-medium text-white backdrop-blur-md transition hover:bg-white/10"
              >
                Ver portfólio
                <ArrowDownRight size={18} />
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-2" aria-label="O que fazemos">
              {content.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/15 bg-night/40 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.div>
        ) : (
          <div className="flex min-h-[24rem] flex-col justify-end gap-4 opacity-40" aria-hidden>
            <div className="h-8 w-64 max-w-full rounded-full bg-white/10" />
            <div className="h-24 w-full max-w-2xl rounded-3xl bg-white/10" />
            <div className="h-24 w-3/4 max-w-xl rounded-3xl bg-white/10" />
          </div>
        )}

        <motion.dl
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-14 grid grid-cols-1 divide-y divide-white/15 border-t border-white/15 sm:mt-16 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-3 py-5 sm:flex-col sm:gap-1 sm:px-6 sm:first:pl-0">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {stat.value}
              </dd>
              <dd className="text-sm text-white/50">{stat.label}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  )
}
