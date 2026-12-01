import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Logo from './Logo'

const navLinks = [
  { href: '#projetos', label: 'Portfólio' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#cases', label: 'Resultados' },
  { href: '#como-funciona', label: 'Método' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [location.pathname])

  const goTo = (e, href) => {
    e.preventDefault()
    setOpen(false)
    if (isHome) {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    navigate(`/${href}`)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`mx-auto flex max-w-[90rem] items-center justify-between gap-4 rounded-full border py-2 pr-2 pl-5 transition-all duration-300 ${
          scrolled || !isHome
            ? 'border-edge bg-night/80 shadow-2xl shadow-black/30 backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
      >
        <Logo invert />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              onClick={(e) => goTo(e, link.href)}
              className="rounded-full px-4 py-2 text-sm text-white/65 transition hover:bg-white/5 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/projetos"
            className="rounded-full px-4 py-2 text-sm text-white/65 transition hover:bg-white/5 hover:text-white"
          >
            Todos os projetos
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="/#proposta"
            onClick={(e) => goTo(e, '#proposta')}
            className="btn-h hidden items-center gap-1.5 rounded-full bg-brand-gradient px-5 text-sm font-semibold text-white transition hover:brightness-110 sm:inline-flex"
          >
            Montar proposta
            <ArrowUpRight size={16} strokeWidth={2.25} />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            className="btn-h inline-flex w-10 items-center justify-center rounded-full border border-edge bg-white/5 text-white transition hover:bg-white/10 md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-2 max-w-[90rem] rounded-3xl border border-edge bg-night/95 p-3 backdrop-blur-xl md:hidden"
            aria-label="Menu"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => goTo(e, link.href)}
                className="font-display block rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight text-white transition hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/projetos"
              className="font-display block rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight text-white transition hover:bg-white/5"
            >
              Todos os projetos
            </Link>
            <a
              href="/#proposta"
              onClick={(e) => goTo(e, '#proposta')}
              className="btn-h mt-2 flex items-center justify-center gap-1.5 rounded-full bg-brand-gradient text-sm font-semibold text-white"
            >
              Montar proposta
              <ArrowUpRight size={16} />
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
