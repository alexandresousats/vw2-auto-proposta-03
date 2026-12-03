/**
 * Consentimento de cookies (LGPD).
 *
 * Guarda a escolha do visitante no localStorage com a data e a versão do aviso.
 * A escolha vale por 12 meses, ou até o admin pedir o consentimento de novo
 * (versão maior em Privacidade e cookies). Sem escolha válida, só o necessário roda.
 */
import { useSyncExternalStore } from 'react'

const KEY = 'vw2-consent'
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000

export const CATEGORIES = ['analytics', 'media']

const listeners = new Set()
let requiredVersion = 1
let openRequested = false
let snapshot = read()

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!saved?.at) return null
    if (Date.now() - new Date(saved.at).getTime() > MAX_AGE_MS) return null
    if ((saved.v || 0) < requiredVersion) return null
    return saved
  } catch {
    return null
  }
}

function emit() {
  snapshot = read()
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Versão exigida pelo CMS; uma escolha mais antiga deixa de valer. */
export function setRequiredVersion(version) {
  const v = Number(version) || 1
  if (v === requiredVersion) return
  requiredVersion = v
  emit()
}

export function getConsent() {
  return snapshot
}

export function hasConsent(category) {
  return Boolean(snapshot?.[category])
}

/** Salva a escolha. `choices` = { analytics: bool, media: bool }. */
export function saveConsent(choices) {
  const value = {
    v: requiredVersion,
    at: new Date().toISOString(),
    analytics: Boolean(choices.analytics),
    media: Boolean(choices.media),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* modo privado: a escolha vale só nesta página */
  }
  openRequested = false
  snapshot = value
  listeners.forEach((fn) => fn())
}

/** Reabre o aviso (link “Preferências de cookies”). */
export function openPreferences() {
  openRequested = true
  listeners.forEach((fn) => fn())
}

export function closePreferences() {
  openRequested = false
  listeners.forEach((fn) => fn())
}

export function isPreferencesOpen() {
  return openRequested
}

export function useConsent() {
  const consent = useSyncExternalStore(subscribe, getConsent, () => null)
  const open = useSyncExternalStore(subscribe, isPreferencesOpen, () => false)
  return { consent, open }
}

export function subscribeConsent(fn) {
  return subscribe(fn)
}
