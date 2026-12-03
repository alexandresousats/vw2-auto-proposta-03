import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import Logo from './Logo'
import { cms } from '../lib/cms'
import { openPreferences } from '../lib/consent'
import { useCmsContent } from '../hooks/useCmsContent'

// Editável em Admin → Páginas → Rodapé. Usado se o CMS estiver fora do ar.
const fallback = {
  description:
    'Agência de crescimento. Marca, conteúdo e tráfego trabalhando juntos para trazer clientes para o seu negócio.',
  ctaLabel: 'Montar proposta',
  ctaLink: '/#proposta',
  links: [
    { url: '/#projetos', label: 'Portfólio' },
    { url: '/#servicos', label: 'Serviços' },
    { url: '/#cases', label: 'Resultados' },
    { url: '/#como-funciona', label: 'Método' },
    { url: '/projetos', label: 'Todos os projetos' },
    { url: '/cases', label: 'Todos os cases' },
  ],
  email: 'contato@vw2digital.com.br',
  phone: '(11) 4000-0000',
  copyright: 'VW2 Digital. Todos os direitos reservados.',
  tagline: 'Crescimento que dá pra medir.',
}

const linkClass = 'text-white/70 transition hover:text-white'

function isExternal(href) {
  return /^(https?:|mailto:|tel:)/i.test(href || '')
}

/** Link interno pelo router; externo em nova aba. */
function FooterLink({ href, className, children }) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  )
}

export default function Footer() {
  const { content } = useCmsContent('vw2:footer', cms.getFooter, {
    fallback,
    isValid: (data) => Boolean(data && Array.isArray(data.links)),
  })
  const f = content || fallback
  const phoneHref = f.phone ? `tel:${f.phone.replace(/[^\d+]/g, '')}` : null

  return (
    <footer className="border-t border-edge bg-night text-white">
      <div className="mx-auto max-w-[90rem] px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo invert size="lg" />
            {f.description && (
              <p className="mt-6 max-w-sm text-base leading-relaxed text-white/55">{f.description}</p>
            )}
            {f.ctaLabel && f.ctaLink && (
              <FooterLink
                href={f.ctaLink}
                className="btn-h mt-7 inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-5 text-sm font-semibold text-white transition hover:brightness-110"
              >
                {f.ctaLabel}
                <ArrowUpRight size={16} />
              </FooterLink>
            )}
          </div>

          {f.links?.length > 0 && (
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-white/40 uppercase">Navegação</p>
              <ul className="mt-5 space-y-3 text-sm">
                {f.links.map((item) => (
                  <li key={`${item.label}-${item.url}`}>
                    <FooterLink href={item.url} className={linkClass}>
                      {item.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(f.email || f.phone) && (
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-white/40 uppercase">Contato</p>
              <ul className="mt-5 space-y-3 text-sm text-white/70">
                {f.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail size={15} className="text-white/40" />
                    <a href={`mailto:${f.email}`} className="transition hover:text-white">
                      {f.email}
                    </a>
                  </li>
                )}
                {f.phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone size={15} className="text-white/40" />
                    <a href={phoneHref} className="transition hover:text-white">
                      {f.phone}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-edge pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <p>
              © {new Date().getFullYear()} {f.copyright}
            </p>
            {/* Fixos, fora do CMS: a LGPD exige acesso fácil às políticas e às preferências. */}
            <nav aria-label="Privacidade" className="flex flex-wrap gap-x-5 gap-y-2">
              <Link to="/privacidade" className="transition hover:text-white">
                Política de Privacidade
              </Link>
              <Link to="/cookies" className="transition hover:text-white">
                Política de Cookies
              </Link>
              <button type="button" onClick={openPreferences} className="cursor-pointer transition hover:text-white">
                Preferências de cookies
              </button>
            </nav>
          </div>
          {f.tagline && <p className="font-serif text-sm italic">{f.tagline}</p>}
        </div>
      </div>
    </footer>
  )
}
