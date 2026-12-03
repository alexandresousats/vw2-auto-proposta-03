import { useEffect } from 'react'
import Footer from '../components/Footer'
import { Markdown } from '../components/Markdown'
import { useLegal } from '../hooks/useLegal'
import { openPreferences } from '../lib/consent'

const pages = {
  privacy: { eyebrow: 'LGPD', title: 'Política de Privacidade' },
  cookies: { eyebrow: 'LGPD', title: 'Política de Cookies' },
}

/** /privacidade e /cookies — texto editado em Admin → Privacidade e cookies. */
export default function LegalPage({ kind }) {
  const { content, ready } = useLegal()
  const page = pages[kind]
  const body = content?.[kind]

  useEffect(() => {
    document.title = `${page.title} — VW2 Digital`
    window.scrollTo(0, 0)
  }, [page.title])

  return (
    <div className="min-h-screen bg-white">
      <main className="pt-28 pb-20 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex rounded-full border border-black/10 bg-white px-3.5 py-1 text-[11px] font-semibold tracking-wider text-muted uppercase">
            {page.eyebrow}
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-ink sm:text-5xl">{page.title}</h1>

          {kind === 'cookies' && (
            <button
              type="button"
              onClick={openPreferences}
              className="btn-h mt-6 inline-flex cursor-pointer items-center rounded-full border border-black/10 px-5 text-sm font-semibold text-ink transition hover:bg-black/5"
            >
              Alterar minhas preferências de cookies
            </button>
          )}

          <div className="mt-10">
            {body ? (
              <Markdown content={body} />
            ) : ready ? (
              <p className="text-muted">
                Não foi possível carregar este texto agora. Para assuntos de privacidade, escreva para{' '}
                {content?.contactEmail || 'o e-mail de contato no rodapé'}.
              </p>
            ) : (
              <div className="space-y-3" aria-hidden>
                <div className="h-4 w-full rounded-full bg-black/5" />
                <div className="h-4 w-5/6 rounded-full bg-black/5" />
                <div className="h-4 w-2/3 rounded-full bg-black/5" />
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
