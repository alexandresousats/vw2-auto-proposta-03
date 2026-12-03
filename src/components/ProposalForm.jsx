import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useProposalStore } from '../store/proposalStore'
import { useServices } from '../hooks/useServices'
import { cms } from '../lib/cms'
import { trackEvent } from '../lib/analytics'

const initialForm = {
  fullName: '',
  email: '',
  whatsapp: '',
  company: '',
  website: '',
  message: '',
}

function validate(form) {
  const errors = {}
  if (!form.fullName.trim() || form.fullName.trim().length < 3) {
    errors.fullName = 'Informe seu nome completo'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'E-mail inválido'
  }
  const digits = form.whatsapp.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 13) {
    errors.whatsapp = 'WhatsApp inválido'
  }
  if (!form.company.trim()) {
    errors.company = 'Informe o nome da empresa'
  }
  if (form.website && form.website.trim()) {
    try {
      const url = form.website.startsWith('http') ? form.website : `https://${form.website}`
      new URL(url)
    } catch {
      errors.website = 'URL inválida'
    }
  }
  return errors
}

function formatWhatsapp(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export default function ProposalForm() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [submitError, setSubmitError] = useState('')
  const selectedServices = useProposalStore((s) => s.selectedServices)
  const clearSelection = useProposalStore((s) => s.clearSelection)
  const services = useServices()

  const selectedList = services.filter((s) => selectedServices[s.id])

  const handleChange = (field) => (e) => {
    let value = e.target.value
    if (field === 'whatsapp') value = formatWhatsapp(value)
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (selectedList.length === 0) {
      setStatus('error')
      return
    }
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('idle')
      return
    }

    setStatus('loading')

    const servicesPayload = selectedList.map((s) => ({
      id: s.id,
      serviceId: s.id,
      title: s.title,
      notes: selectedServices[s.id]?.notes || '',
    }))

    try {
      await cms.createProposal({
        fullName: form.fullName,
        email: form.email,
        whatsapp: form.whatsapp,
        company: form.company,
        website: form.website || undefined,
        message: form.message || undefined,
        services: servicesPayload,
        status: 'nova',
      })
      trackEvent('generate_lead', {
        lead_source: 'proposta_site',
        services: servicesPayload.map((s) => s.title).join(', '),
        services_count: servicesPayload.length,
      })
      setStatus('success')
      setForm(initialForm)
      clearSelection()
    } catch (err) {
      setStatus('error')
      setSubmitError(
        err.message ||
          'Não foi possível enviar. Verifique se o CMS está online e tente novamente.',
      )
    }
  }

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center rounded-[2rem] border border-brand/40 bg-brand/5 p-10 text-center"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-gradient text-white">
          <CheckCircle2 size={28} />
        </span>
        <h3 className="font-display mt-5 text-2xl font-semibold text-white">Pedido recebido!</h3>
        <p className="mt-2 max-w-md text-sm text-white/60">
          Nosso time já está analisando. Você recebe a proposta completa em até 24h úteis, por
          e-mail e WhatsApp.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="btn-h mt-7 inline-flex items-center rounded-full border border-edge px-6 text-sm font-semibold text-white transition hover:bg-white/5"
        >
          Montar nova proposta
        </button>
      </motion.div>
    )
  }

  return (
    <form
      id="proposal-form"
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-edge bg-night-2/50 p-5 sm:p-7"
      noValidate
    >
      <h3 className="font-display text-lg font-semibold text-white">
        <span className="text-brand">2.</span> Seus dados
      </h3>
      <p className="mt-1 text-sm text-white/50">
        Só o essencial para montarmos sua proposta.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field
          label="Nome completo"
          required
          error={errors.fullName}
          value={form.fullName}
          onChange={handleChange('fullName')}
          placeholder="Seu nome"
        />
        <Field
          label="E-mail"
          type="email"
          required
          error={errors.email}
          value={form.email}
          onChange={handleChange('email')}
          placeholder="voce@empresa.com"
        />
        <Field
          label="WhatsApp"
          required
          error={errors.whatsapp}
          value={form.whatsapp}
          onChange={handleChange('whatsapp')}
          placeholder="(11) 99999-9999"
        />
        <Field
          label="Nome da empresa"
          required
          error={errors.company}
          value={form.company}
          onChange={handleChange('company')}
          placeholder="Sua empresa"
        />
        <Field
          label="Site atual"
          className="sm:col-span-2"
          error={errors.website}
          value={form.website}
          onChange={handleChange('website')}
          placeholder="www.exemplo.com.br (opcional)"
        />
        <div className="sm:col-span-2">
          <label htmlFor="proposal-message" className="mb-1.5 block text-sm font-medium text-white/80">Qual é o seu principal objetivo?</label>
          <textarea
            id="proposal-message"
            rows={3}
            value={form.message}
            onChange={handleChange('message')}
            placeholder="Ex.: dobrar os agendamentos, lançar uma marca nova, vender mais pelo Instagram..."
            className="w-full resize-none rounded-2xl border border-edge bg-night px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
        </div>
      </div>

      <AnimatePresence>
        {status === 'error' && selectedList.length === 0 && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-2 text-sm text-red-400"
          >
            <AlertCircle size={16} />
            Selecione ao menos um serviço antes de enviar.
          </motion.p>
        )}
        {submitError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-2 text-sm text-red-400"
          >
            <AlertCircle size={16} />
            {submitError}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={status === 'loading'}
        className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-gradient text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-70 sm:w-auto sm:px-8"
      >
        {status === 'loading' ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Enviando...
          </>
        ) : (
          'Enviar e receber proposta'
        )}
      </button>

      {/* Aviso de tratamento (LGPD, art. 9º): base legal é o pedido de proposta, não consentimento. */}
      <p className="mt-4 max-w-xl text-xs leading-relaxed text-white/45">
        Usamos seus dados só para preparar e conversar sobre a proposta. Veja como tratamos e
        protegemos seus dados na{' '}
        <Link to="/privacidade" className="underline underline-offset-2 transition hover:text-white">
          Política de Privacidade
        </Link>
        .
      </p>
    </form>
  )
}

function Field({ label, error, required, className = '', type = 'text', ...props }) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-white/80">
        {label}
        {required && <span className="text-white/40"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        className={`h-12 w-full rounded-full border bg-night px-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20'
            : 'border-edge focus:border-brand focus:ring-brand/30'
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
