import { useProposalStore } from '../store/proposalStore'
import { useServices } from '../hooks/useServices'
import ServiceCard from './ServiceCard'
import { niceTitle } from '../lib/format'
import ProposalForm from './ProposalForm'
import SectionHeading, { Accent } from './ui/SectionHeading'
import { MessageSquareText, Trash2, X } from 'lucide-react'

export default function ProposalBuilder() {
  const services = useServices()
  const selectedServices = useProposalStore((s) => s.selectedServices)
  const toggleService = useProposalStore((s) => s.toggleService)
  const setServiceNotes = useProposalStore((s) => s.setServiceNotes)
  const clearSelection = useProposalStore((s) => s.clearSelection)

  const selectedList = services.filter((s) => selectedServices[s.id])
  const count = selectedList.length

  return (
    <section id="proposta" className="scroll-mt-24 bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="06"
          eyebrow="Monte sua proposta"
          title={
            <>
              Seu plano de crescimento <Accent className="text-brand-gradient">em 2 minutos.</Accent>
            </>
          }
          aside="Escolha os serviços, conte o seu objetivo e envie. Nosso time analisa e responde com a proposta completa."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-edge bg-night-2/50 p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-white">
                  <span className="text-brand">1.</span> Selecione os serviços
                </h3>
                {count > 0 && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white/50 transition hover:text-red-400"
                  >
                    <Trash2 size={14} />
                    Limpar
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((service, index) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    index={index}
                    selected={Boolean(selectedServices[service.id])}
                    onToggle={() => toggleService(service.id)}
                  />
                ))}
              </div>
            </div>

            {count > 0 && (
              <div className="rounded-[2rem] border border-edge bg-night-2/50 p-5 sm:p-7">
                <div className="mb-5 flex items-center gap-2">
                  <MessageSquareText size={18} className="text-brand" />
                  <h3 className="font-display text-lg font-semibold text-white">
                    Conte o que espera de cada serviço
                  </h3>
                </div>
                <div className="space-y-4">
                  {selectedList.map((service) => (
                    <div key={service.id}>
                      <label
                        htmlFor={`notes-${service.id}`}
                        className="mb-1.5 block text-xs font-medium tracking-wide text-white/50 uppercase"
                      >
                        {niceTitle(service.title)}
                      </label>
                      <textarea
                        id={`notes-${service.id}`}
                        rows={2}
                        value={selectedServices[service.id]?.notes || ''}
                        onChange={(e) => setServiceNotes(service.id, e.target.value)}
                        placeholder="Objetivo, prazo ou prioridade (opcional)"
                        className="w-full resize-none rounded-2xl border border-edge bg-night px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-brand focus:ring-2 focus:ring-brand/30"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ProposalForm />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[2rem] border border-edge bg-night-2 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-white">Sua proposta</h3>
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-brand-gradient px-2 text-xs font-bold text-white">
                  {count}
                </span>
              </div>

              {count === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-white/50">
                  Nenhum serviço ainda. Escolha ao lado o que sua marca precisa agora.
                </p>
              ) : (
                <ul className="mt-5 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                  {selectedList.map((service) => (
                    <li
                      key={service.id}
                      className="flex items-start justify-between gap-2 rounded-2xl border border-edge bg-night px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm leading-snug font-medium text-white">{niceTitle(service.title)}</p>
                        {selectedServices[service.id]?.notes && (
                          <p className="mt-1 truncate text-xs text-white/45">
                            {selectedServices[service.id].notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className="mt-0.5 shrink-0 rounded-full p-1 text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
                        aria-label={`Remover ${service.title}`}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                disabled={count === 0}
                onClick={() =>
                  document
                    .querySelector('#proposal-form')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
                className={`btn-h mt-6 inline-flex w-full items-center justify-center rounded-full text-sm font-semibold transition ${
                  count > 0
                    ? 'bg-brand-gradient text-white hover:brightness-110'
                    : 'cursor-not-allowed bg-white/5 text-white/30'
                }`}
              >
                {count > 0 ? 'Continuar para meus dados' : 'Selecione um serviço'}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
