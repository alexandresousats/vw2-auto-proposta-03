import { Check, Plus } from 'lucide-react'
import { motion } from 'framer-motion'

import { niceTitle } from '../lib/format'

export default function ServiceCard({ service, selected, onToggle, index = 0, variant = 'card' }) {
  const Icon = service.icon
  const title = niceTitle(service.title)

  if (variant === 'list') {
    return (
      <motion.li
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-20px' }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
        className="border-b border-edge"
      >
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={selected}
          className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-start gap-4 py-6 text-left sm:grid-cols-[3.5rem_1fr_auto] sm:gap-6"
        >
          <span className="font-display pt-1 text-sm text-white/30">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="min-w-0">
            <h3
              className={`font-display text-xl font-semibold tracking-tight transition sm:text-2xl ${
                selected ? 'text-brand' : 'text-white group-hover:text-brand'
              }`}
            >
              {title}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/50">
              {service.description}
            </p>
          </div>
          <span
            className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
              selected
                ? 'border-brand bg-brand-gradient text-white'
                : 'border-edge text-white/60 group-hover:border-brand group-hover:text-brand'
            }`}
            aria-hidden
          >
            {selected ? <Check size={16} strokeWidth={2.5} /> : <Plus size={16} />}
          </span>
          <span className="sr-only">{selected ? 'Adicionado à proposta' : 'Adicionar à proposta'}</span>
        </button>
      </motion.li>
    )
  }

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
      onClick={onToggle}
      aria-pressed={selected}
      className={`group flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${
        selected
          ? 'border-brand bg-brand/10'
          : 'border-edge bg-night-2 hover:border-white/25'
      }`}
    >
      {Icon && (
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
            selected ? 'bg-brand-gradient text-white' : 'bg-white/5 text-white/70'
          }`}
        >
          <Icon size={18} strokeWidth={1.75} />
        </span>
      )}
      <span className={`min-w-0 flex-1 text-sm font-medium ${selected ? 'text-white' : 'text-white/80'}`}>
        {title}
      </span>
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
          selected ? 'border-brand bg-brand-gradient text-white' : 'border-edge text-white/40'
        }`}
        aria-hidden
      >
        {selected ? <Check size={13} strokeWidth={3} /> : <Plus size={13} />}
      </span>
    </motion.button>
  )
}
