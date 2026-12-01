import { cms } from '../lib/cms'
import { Markdown } from './Markdown'
import { useCmsContent } from '../hooks/useCmsContent'

const fallback = {
  text: 'Marcas que já **crescem com a VW2**',
  logos: [
    { name: 'Clínica Vitalis', image: '' },
    { name: 'Casa Aurora', image: '' },
    { name: 'NovaTech', image: '' },
    { name: 'Atlas Imóveis', image: '' },
    { name: 'Noir Parfum', image: '' },
    { name: 'Clean & Glow', image: '' },
  ],
}

async function fetchTrustBar() {
  const remote = await cms.getTrustBar()
  if (!remote?.text) return null
  return {
    text: remote.text,
    logos: remote.logos?.length ? remote.logos : fallback.logos,
  }
}

function LogoItem({ logo }) {
  if (logo.image) {
    return (
      <img
        src={logo.image}
        alt={logo.name}
        className="h-8 w-auto max-w-[8rem] shrink-0 object-contain opacity-60 brightness-0 invert sm:h-10"
      />
    )
  }
  return (
    <span className="font-display shrink-0 text-xl font-semibold tracking-tight whitespace-nowrap text-white/35 select-none sm:text-2xl">
      {logo.name}
    </span>
  )
}

export default function TrustBar() {
  const { content } = useCmsContent('vw2:trust-bar', fetchTrustBar, {
    fallback,
    isValid: (data) => Boolean(data?.text),
  })

  if (!content) {
    return <section className="h-28 border-y border-edge bg-night" aria-hidden />
  }

  const logos = content.logos
  const loop = [...logos, ...logos]

  return (
    <section className="border-y border-edge bg-night">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:gap-10 lg:px-8">
        <Markdown
          content={content.text}
          className="markdown-on-dark max-w-[14rem] shrink-0 !space-y-0 text-sm [&_p]:m-0 [&_strong]:font-semibold [&_strong]:text-white"
        />
        <div className="trust-marquee w-full min-w-0 flex-1">
          <div className="trust-marquee-track">
            {loop.map((logo, i) => (
              <div
                key={`${logo.name}-${i}`}
                className="flex items-center gap-10 px-5 sm:px-6"
                aria-hidden={i >= logos.length ? true : undefined}
              >
                <LogoItem logo={logo} />
                <span className="text-brand/60" aria-hidden>✦</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
