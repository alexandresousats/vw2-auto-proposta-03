import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import Logo from './Logo'

const nav = [
  { to: '/#projetos', label: 'Portfólio' },
  { to: '/#servicos', label: 'Serviços' },
  { to: '/#cases', label: 'Resultados' },
  { to: '/#como-funciona', label: 'Método' },
  { to: '/projetos', label: 'Todos os projetos' },
  { to: '/cases', label: 'Todos os cases' },
]

export default function Footer() {
  return (
    <footer className="border-t border-edge bg-night text-white">
      <div className="mx-auto max-w-[90rem] px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo invert size="lg" />
            <p className="mt-6 max-w-sm text-base leading-relaxed text-white/55">
              Agência de crescimento. Marca, conteúdo e tráfego trabalhando juntos para trazer
              clientes para o seu negócio.
            </p>
            <Link
              to="/#proposta"
              className="btn-h mt-7 inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Montar proposta
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-white/40 uppercase">Navegação</p>
            <ul className="mt-5 space-y-3 text-sm">
              {nav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-white/70 transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-white/40 uppercase">Contato</p>
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-white/40" />
                contato@vw2digital.com.br
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-white/40" />
                (11) 4000-0000
              </li>
            </ul>
            <a
              href={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/admin`}
              className="mt-6 inline-block text-sm text-white/40 transition hover:text-white"
            >
              Acessar CMS →
            </a>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-edge pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VW2 Digital. Todos os direitos reservados.</p>
          <p className="font-serif text-sm italic">Crescimento que dá pra medir.</p>
        </div>
      </div>
    </footer>
  )
}
