import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useLegal } from '../hooks/useLegal'
import {
  closePreferences,
  saveConsent,
  setRequiredVersion,
  useConsent,
} from '../lib/consent'

const categories = [
  {
    id: 'necessary',
    title: 'Necessários',
    text: 'Fazem o site funcionar: guardam sua escolha sobre cookies e os serviços selecionados para a proposta. Sempre ativos.',
    locked: true,
  },
  {
    id: 'analytics',
    title: 'Estatísticas',
    text: 'Google Analytics: páginas visitadas, origem da visita e dispositivo, de forma agregada, para melhorar o site.',
  },
  {
    id: 'media',
    title: 'Mídia incorporada',
    text: 'Vídeos do YouTube ou do Vimeo. Esses serviços gravam cookies próprios quando o vídeo carrega.',
  },
]

function Switch({ checked, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-edge transition disabled:cursor-not-allowed disabled:opacity-60 ${
        checked ? 'bg-brand-gradient' : 'bg-white/10'
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition ${
          checked ? 'translate-x-5.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}

export default function CookieBanner() {
  const { content: legal } = useLegal()
  const { consent, open } = useConsent()
  const [customizing, setCustomizing] = useState(false)
  const [choices, setChoices] = useState({ analytics: false, media: false })

  useEffect(() => {
    if (legal?.version) setRequiredVersion(legal.version)
  }, [legal?.version])

  // Ao reabrir pelas preferências, começa da escolha atual.
  useEffect(() => {
    if (open) {
      setChoices({ analytics: Boolean(consent?.analytics), media: Boolean(consent?.media) })
      setCustomizing(true)
    }
  }, [open, consent])

  const visible = open || !consent

  const decide = (value) => {
    saveConsent(value)
    setCustomizing(false)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[30rem]"
        >
          <div className="max-h-[calc(100svh-1.5rem)] overflow-y-auto rounded-[1.5rem] border border-edge bg-night-2/95 p-5 text-white shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <p id="cookie-title" className="font-display text-lg font-semibold tracking-tight">
                {customizing ? 'Preferências de cookies' : 'Sua privacidade'}
              </p>
              {open && consent && (
                <button
                  type="button"
                  onClick={() => {
                    closePreferences()
                    setCustomizing(false)
                  }}
                  aria-label="Fechar"
                  className="-mt-1 -mr-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <p className="mt-2 text-sm leading-relaxed text-white/70">{legal?.banner}</p>

            {customizing && (
              <ul className="mt-5 divide-y divide-edge border-y border-edge">
                {categories.map((cat) => (
                  <li key={cat.id} className="flex items-start justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{cat.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-white/55">{cat.text}</p>
                    </div>
                    <Switch
                      label={cat.title}
                      checked={cat.locked ? true : choices[cat.id]}
                      disabled={cat.locked}
                      onChange={(v) => setChoices((c) => ({ ...c, [cat.id]: v }))}
                    />
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-4 text-xs text-white/50">
              Saiba mais na{' '}
              <Link to="/privacidade" className="underline underline-offset-2 hover:text-white">
                Política de Privacidade
              </Link>{' '}
              e na{' '}
              <Link to="/cookies" className="underline underline-offset-2 hover:text-white">
                Política de Cookies
              </Link>
              .
            </p>

            {/* Recusar e aceitar com o mesmo peso visual: recusar não pode ser mais difícil. */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              {customizing ? (
                <>
                  <button
                    type="button"
                    onClick={() => decide({ analytics: false, media: false })}
                    className="btn-h inline-flex cursor-pointer items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-night transition hover:bg-white/85"
                  >
                    Recusar todos
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(choices)}
                    className="btn-h inline-flex cursor-pointer items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-night transition hover:bg-white/85"
                  >
                    Salvar escolhas
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => decide({ analytics: false, media: false })}
                    className="btn-h inline-flex cursor-pointer items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-night transition hover:bg-white/85"
                  >
                    Recusar
                  </button>
                  <button
                    type="button"
                    onClick={() => decide({ analytics: true, media: true })}
                    className="btn-h inline-flex cursor-pointer items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-night transition hover:bg-white/85"
                  >
                    Aceitar todos
                  </button>
                </>
              )}
            </div>
            {!customizing && (
              <button
                type="button"
                onClick={() => setCustomizing(true)}
                className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full border border-edge text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                Personalizar
              </button>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
