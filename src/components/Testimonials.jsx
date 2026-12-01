import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { testimonials as fallbackTestimonials } from '../data/testimonials'
import { cms } from '../lib/cms'
import SectionHeading, { Accent } from './ui/SectionHeading'

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState(fallbackTestimonials)

  useEffect(() => {
    let active = true
    cms.getTestimonials().then((remote) => {
      if (active && remote?.length) setTestimonials(remote)
    })
    return () => {
      active = false
    }
  }, [])

  const [featured, ...rest] = testimonials

  return (
    <section className="bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="07"
          eyebrow="Depoimentos"
          title={
            <>
              Quem cresce com a gente <Accent className="text-brand-gradient">indica.</Accent>
            </>
          }
        />

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          {featured && (
            <motion.blockquote
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="flex flex-col justify-between rounded-[2rem] bg-brand-gradient p-8 text-white sm:p-10"
            >
              <p className="font-display text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
                “{featured.quote}”
              </p>
              <Author item={featured} onBrand />
            </motion.blockquote>
          )}

          <div className="grid gap-4">
            {rest.map((item, index) => (
              <motion.blockquote
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: (index + 1) * 0.08 }}
                className="flex flex-col justify-between rounded-[2rem] border border-edge bg-night-2 p-7"
              >
                <div>
                  <div className="flex gap-1 text-brand" aria-label={`${item.rating} de 5 estrelas`}>
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" aria-hidden />
                    ))}
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-white/75">“{item.quote}”</p>
                </div>
                <Author item={item} />
              </motion.blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Author({ item, onBrand = false }) {
  return (
    <footer className="mt-8 flex items-center gap-3">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
          onBrand ? 'bg-white text-accent-purple' : 'bg-white/10 text-white'
        }`}
        aria-hidden
      >
        {initials(item.name)}
      </span>
      <div>
        <p className="font-semibold text-white">{item.name}</p>
        <p className={`text-sm ${onBrand ? 'text-white/75' : 'text-white/45'}`}>{item.role}</p>
      </div>
    </footer>
  )
}
