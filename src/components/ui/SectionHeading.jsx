/**
 * Cabeçalho de seção do redesign: rótulo numerado + título grande (com
 * trecho em serifa itálica) + texto/ação opcional à direita.
 *
 * @param {{ index?: string, eyebrow: string, title: React.ReactNode, aside?: React.ReactNode, tone?: 'dark' | 'light' }} props
 */
export default function SectionHeading({ index, eyebrow, title, aside, tone = 'dark' }) {
  const dark = tone === 'dark'
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
      <div className="max-w-3xl">
        <p
          className={`flex items-center gap-3 text-xs font-medium tracking-[0.18em] uppercase ${
            dark ? 'text-white/50' : 'text-ink/50'
          }`}
        >
          {index && <span className={dark ? 'text-brand' : 'text-ink'}>{index}</span>}
          <span className={`h-px w-8 ${dark ? 'bg-white/20' : 'bg-ink/20'}`} aria-hidden />
          {eyebrow}
        </p>
        <h2
          className={`font-display mt-5 text-4xl leading-[0.95] font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl ${
            dark ? 'text-white' : 'text-ink'
          }`}
        >
          {title}
        </h2>
      </div>
      {aside && (
        <div className={`max-w-sm text-base leading-relaxed ${dark ? 'text-white/55' : 'text-ink/60'}`}>
          {aside}
        </div>
      )}
    </div>
  )
}

/** Trecho em serifa itálica dentro de um título. */
export function Accent({ children, className = '' }) {
  return (
    <span className={`font-serif font-normal tracking-[-0.01em] italic ${className}`}>
      {children}
    </span>
  )
}
