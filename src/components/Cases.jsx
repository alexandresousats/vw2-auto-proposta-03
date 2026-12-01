import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { cases as fallbackCases } from '../data/cases'
import { cms } from '../lib/cms'
import SectionHeading, { Accent } from './ui/SectionHeading'

const AUTO_MS = 4500
const GAP = 20

function CaseCard({ item }) {
  return (
    <article className="grid h-full min-h-[24rem] overflow-hidden rounded-[2rem] border border-edge bg-night-2 md:min-h-[28rem] md:grid-cols-[minmax(15rem,38%)_1fr]">
      <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-white/40 uppercase">{item.sector}</p>
          <p className="font-display mt-2 text-xl font-semibold tracking-tight text-white">{item.client}</p>
        </div>

        <div>
          <p className="font-display text-6xl leading-none font-semibold tracking-[-0.04em] text-brand-gradient sm:text-7xl">
            {item.result}
          </p>
          <p className="mt-3 text-base text-white/60">{item.resultLabel}</p>
        </div>

        {item.metrics?.length > 0 ? (
          <dl className="grid grid-cols-3 gap-3 border-t border-edge pt-5">
            {item.metrics.map((m) => (
              <div key={m.label} className="flex min-w-0 flex-col-reverse">
                <dt className="mt-0.5 text-[11px] leading-tight text-white/40">{m.label}</dt>
                <dd className="font-display text-lg font-semibold text-white">{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <div className="relative min-h-[14rem] bg-night-3 md:min-h-0">
        {item.image ? (
          <img
            src={item.image}
            alt={item.client}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-night-2/40 to-transparent" />
      </div>
    </article>
  )
}

export default function Cases() {
  const [cases, setCases] = useState(fallbackCases)
  const n = cases.length
  const slides = useMemo(
    () => (n ? [...cases, ...cases, ...cases] : []),
    [cases, n],
  )
  const [index, setIndex] = useState(n || 0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const trackRef = useRef(null)
  const [slideWidth, setSlideWidth] = useState(0)
  const reduceMotion = useReducedMotion()
  const step = slideWidth + GAP

  useEffect(() => {
    let alive = true
    cms.getCases().then((remote) => {
      if (alive && remote?.length) setCases(remote)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (n > 0) {
      setAnimate(false)
      setIndex(n)
      requestAnimationFrame(() => setAnimate(true))
    }
  }, [n])

  useEffect(() => {
    const measure = () => {
      const first = trackRef.current?.querySelector('[data-case-slide]')
      if (first) setSlideWidth(first.getBoundingClientRect().width)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [slides.length])

  useEffect(() => {
    if (n <= 1 || paused || reduceMotion) return undefined
    const id = window.setInterval(() => {
      setAnimate(true)
      setIndex((i) => i + 1)
    }, AUTO_MS)
    return () => window.clearInterval(id)
  }, [n, paused, reduceMotion])

  const realIndex = n ? ((index % n) + n) % n : 0
  const offset = slideWidth > 0 ? index * step : 0
  const framePad = slideWidth > 0 ? `max(1rem, calc((100% - ${slideWidth}px) / 2))` : '1rem'

  const jumpToEquivalent = () => {
    if (n <= 1) return
    if (index >= n * 2) {
      setAnimate(false)
      setIndex(index - n)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimate(true))
      })
    } else if (index < n) {
      setAnimate(false)
      setIndex(index + n)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimate(true))
      })
    }
  }

  const goTo = (targetReal) => {
    if (!n) return
    setAnimate(true)
    setIndex(n + targetReal)
  }

  return (
    <section id="cases" className="scroll-mt-24 overflow-hidden bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="03"
          eyebrow="Resultados"
          title={
            <>
              Números que <Accent className="text-brand-gradient">pagam o investimento.</Accent>
            </>
          }
          aside={
            <>
              Medimos sucesso em clientes e faturamento, não em curtidas.{' '}
              <Link to="/cases" className="text-white underline decoration-white/30 underline-offset-4 transition hover:decoration-white">
                Ver todos os cases
              </Link>
            </>
          }
        />
      </div>

      <div
        className="relative mt-14"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false)
        }}
      >
        <div
          className="overflow-hidden"
          style={{ paddingLeft: framePad, paddingRight: framePad }}
        >
          <motion.div
            ref={trackRef}
            className="flex"
            style={{ gap: GAP }}
            animate={{ x: -offset }}
            transition={
              !animate || reduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 120, damping: 22 }
            }
            onAnimationComplete={jumpToEquivalent}
          >
            {slides.map((item, i) => (
              <div
                key={`${item.id}-${i}`}
                data-case-slide
                className="w-[min(92vw,52rem)] shrink-0 sm:w-[min(88vw,56rem)]"
                aria-hidden={i % n !== realIndex}
              >
                <CaseCard item={item} />
              </div>
            ))}
          </motion.div>
        </div>

        {n > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            {cases.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Ir para case ${item.client}`}
                aria-current={i === realIndex}
                onClick={() => goTo(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === realIndex ? 'w-8 bg-brand-gradient' : 'w-1.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
