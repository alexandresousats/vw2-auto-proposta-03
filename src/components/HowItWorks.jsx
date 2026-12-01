import { motion } from 'framer-motion'
import { howItWorks } from '../data/testimonials'
import SectionHeading, { Accent } from './ui/SectionHeading'

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-24 bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="05"
          eyebrow="Método VW2"
          title={
            <>
              Do diagnóstico à escala, <Accent className="text-brand-gradient">sem achismo.</Accent>
            </>
          }
          aside="Um processo claro, com metas definidas no começo e relatório de resultado todo mês."
        />

        <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((item, index) => (
            <motion.li
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="relative flex flex-col rounded-3xl border border-edge bg-night-2 p-7"
            >
              <span className="font-serif text-6xl leading-none text-brand-gradient italic">{item.step}</span>
              <h3 className="font-display mt-10 text-xl font-semibold tracking-tight text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{item.description}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
