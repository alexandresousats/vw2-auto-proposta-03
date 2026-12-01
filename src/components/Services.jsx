import { useProposalStore } from '../store/proposalStore'
import { useServices } from '../hooks/useServices'
import ServiceCard from './ServiceCard'
import SectionHeading, { Accent } from './ui/SectionHeading'

export default function Services() {
  const services = useServices()
  const selectedServices = useProposalStore((s) => s.selectedServices)
  const toggleService = useProposalStore((s) => s.toggleService)
  const half = Math.ceil(services.length / 2)
  const columns = [services.slice(0, half), services.slice(half)]

  return (
    <section id="servicos" className="scroll-mt-24 bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="04"
          eyebrow="Serviços"
          title={
            <>
              Tudo o que sua marca precisa para <Accent className="text-brand-gradient">vender mais.</Accent>
            </>
          }
          aside={
            <>
              Escolha só o que faz sentido agora. Toque no <span className="text-brand">+</span>{' '}
              para incluir o serviço na sua proposta.
            </>
          }
        />

        <div className="mt-14 grid gap-x-12 border-t border-edge md:grid-cols-2">
          {columns.map((column, colIndex) => (
            <ul key={colIndex} className="min-w-0">
              {column.map((service, rowIndex) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  index={colIndex * half + rowIndex}
                  variant="list"
                  selected={Boolean(selectedServices[service.id])}
                  onToggle={() => toggleService(service.id)}
                />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
