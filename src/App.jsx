import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { disableAnalytics, initAnalytics, trackPageView } from './lib/analytics'
import { useConsent } from './lib/consent'
import Header from './components/Header'
import BackToTop from './components/BackToTop'
import CookieBanner from './components/CookieBanner'
import Home from './pages/Home'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Cases from './pages/Cases'
import ClientProposal from './pages/ClientProposal'
import Preview from './pages/Preview'
import LegalPage from './pages/LegalPage'

function AppShell() {
  const location = useLocation()
  const hideHeader =
    location.pathname.startsWith('/proposta/') || location.pathname.startsWith('/preview')

  const isPreview = location.pathname.startsWith('/preview')
  const { consent } = useConsent()
  const analyticsAllowed = Boolean(consent?.analytics)

  // Visualização de página a cada rota, só com consentimento. A pré-visualização do admin não conta.
  // Ao aceitar depois, a página atual é enviada nesse momento.
  useEffect(() => {
    if (isPreview) return
    if (!analyticsAllowed) {
      disableAnalytics()
      return
    }
    initAnalytics()
    trackPageView(location.pathname + location.search)
  }, [location.pathname, location.search, analyticsAllowed, isPreview])

  return (
    <>
      {!hideHeader && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projetos" element={<Projects />} />
        <Route path="/projetos/:slug" element={<ProjectDetail />} />
        <Route path="/cases" element={<Cases />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="/proposta/:token" element={<ClientProposal />} />
        <Route path="/privacidade" element={<LegalPage kind="privacy" />} />
        <Route path="/cookies" element={<LegalPage kind="cookies" />} />
      </Routes>
      {!hideHeader && <BackToTop />}
      {!isPreview && <CookieBanner />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
