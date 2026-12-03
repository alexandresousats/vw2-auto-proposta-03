/**
 * Google Analytics 4 (gtag.js) para o site.
 *
 * O ID da métrica vem do CMS (Sistema → Google Analytics). VITE_GA_MEASUREMENT_ID,
 * se definido no build, tem prioridade — útil para ligar sem depender da API.
 * As visualizações de página são enviadas a cada troca de rota (SPA).
 * Nada carrega nem é enviado sem consentimento para "Estatísticas" (LGPD).
 */
import { cms } from './cms'
import { hasConsent } from './consent'

let measurementId = null
let ready = null
const queue = []

function loadGtag(id) {
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  // page_view é enviado à mão em cada rota, para não contar duas vezes.
  window.gtag('config', id, { send_page_view: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

/** Busca o ID e carrega o gtag uma única vez. Sem ID, nada é carregado. */
export function initAnalytics() {
  if (!hasConsent('analytics')) return Promise.resolve(false)
  if (measurementId) window[`ga-disable-${measurementId}`] = false
  if (ready) return ready

  ready = (async () => {
    const fromEnv = import.meta.env.VITE_GA_MEASUREMENT_ID
    const fromCms = fromEnv ? null : (await cms.getAnalytics())?.measurementId
    const id = (fromEnv || fromCms || '').trim()
    if (!/^G-[A-Z0-9]+$/i.test(id)) return false

    measurementId = id
    loadGtag(id)
    queue.splice(0).forEach(([name, params]) => window.gtag('event', name, params))
    return true
  })().catch(() => false)

  return ready
}

/** Evento GA4. Chamadas feitas antes do gtag carregar ficam na fila. */
export function trackEvent(name, params = {}) {
  if (!hasConsent('analytics')) return
  if (measurementId && window.gtag) {
    window.gtag('event', name, params)
  } else if (!ready || queue.length < 50) {
    queue.push([name, params])
  }
}

export function trackPageView(path) {
  trackEvent('page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  })
}

/** Consentimento retirado: para o envio e apaga os cookies do GA (_ga, _ga_<ID>). */
export function disableAnalytics() {
  queue.length = 0
  if (measurementId) window[`ga-disable-${measurementId}`] = true

  // O GA grava no domínio mais alto possível (ex.: .vw2digital.com.br): tenta cada nível.
  const labels = window.location.hostname.split('.')
  const domains = ['', ...labels.slice(0, -1).map((_, i) => `.${labels.slice(i).join('.')}`)]
  document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'))
    .forEach((name) => {
      domains.forEach((domain) => {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`
      })
    })
}
