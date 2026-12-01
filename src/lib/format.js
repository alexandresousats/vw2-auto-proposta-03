/** Títulos vêm em caixa alta do CMS; exibimos em caixa normal. */
export function niceTitle(title = '') {
  if (title !== title.toUpperCase()) return title
  const lower = title.toLocaleLowerCase('pt-BR')
  const text = lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1)
  return text
    .replace(/\bcrm\b/gi, 'CRM')
    .replace(/\bwhatsapp\b/gi, 'WhatsApp')
    .replace(/\bgoogle\b/gi, 'Google')
    .replace(/\bseo\b/gi, 'SEO')
}

/** Rola suavemente até uma âncora da home (ex.: '#proposta'). */
export function scrollToAnchor(e, href) {
  if (!href?.startsWith('#')) return
  const target = document.querySelector(href)
  if (!target) return
  e?.preventDefault()
  target.scrollIntoView({ behavior: 'smooth' })
}
