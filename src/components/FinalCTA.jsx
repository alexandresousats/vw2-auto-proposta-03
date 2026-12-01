import { ArrowUpRight } from 'lucide-react'
import { Accent } from './ui/SectionHeading'
import { scrollToAnchor } from '../lib/format'

export default function FinalCTA() {
  return (
    <section className="bg-night px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-brand-gradient px-6 py-20 text-white sm:px-12 sm:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -bottom-40 -z-10 h-[30rem] w-[30rem] rounded-full border-[3rem] border-white/10"
        />
        <div className="mx-auto max-w-[90rem]">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase">Próximo passo</p>
          <h2 className="font-display mt-6 max-w-5xl text-5xl leading-[0.9] font-semibold tracking-[-0.045em] sm:text-7xl lg:text-8xl">
            Bora fazer sua marca <Accent>crescer?</Accent>
          </h2>
          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-lg text-white/80">
              Monte sua proposta em 2 minutos. Respondemos com um plano sob medida em até 24h
              úteis.
            </p>
            <a
              href="#proposta"
              onClick={(e) => scrollToAnchor(e, '#proposta')}
              className="group inline-flex h-14 shrink-0 items-center gap-2 self-start rounded-full bg-white px-8 text-base font-semibold text-night transition hover:bg-white/90"
            >
              Montar minha proposta
              <ArrowUpRight
                size={18}
                className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
