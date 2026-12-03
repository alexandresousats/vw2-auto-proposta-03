import { cms } from '../lib/cms'
import { useCmsContent } from './useCmsContent'

/** Usado só se o CMS estiver fora do ar e não houver cache. */
export const legalFallback = {
  privacy: '',
  cookies: '',
  banner:
    'Usamos cookies necessários para o site funcionar e, com a sua permissão, cookies de estatística (Google Analytics) e de vídeos incorporados (YouTube/Vimeo). Você pode aceitar, recusar ou escolher por categoria.',
  updatedAt: null,
  version: 1,
  contactEmail: null,
}

async function fetchLegal() {
  const remote = await cms.getLegal()
  if (!remote?.privacy) return null
  return { ...legalFallback, ...remote }
}

/** Textos legais e aviso de cookies editados em Admin → Privacidade e cookies. */
export function useLegal() {
  return useCmsContent('vw2:legal', fetchLegal, {
    fallback: legalFallback,
    isValid: (data) => Boolean(data?.banner),
  })
}
