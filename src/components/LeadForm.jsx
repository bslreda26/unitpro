import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useContact } from '../context/ContactContext.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { WhatsAppLeadModal } from './WhatsAppLeadModal.jsx'
import { LeadFields } from './LeadFields.jsx'
import {
  LEAD_EVENT,
  LEAD_FORM_ID,
  buildLeadMessage,
  emptyLeadValues,
  focusLeadForm,
  isLeadValid,
  publishLeadMessage,
  sendLead,
} from '../utils/lead.js'

export function LeadForm() {
  const { t } = useI18n()
  const { whatsappNumber } = useContact()
  const location = useLocation()
  const navigate = useNavigate()
  const [values, setValues] = useState(emptyLeadValues)
  const [context, setContext] = useState('')
  const [touched, setTouched] = useState(false)
  const [result, setResult] = useState(null)
  const [popupOpen, setPopupOpen] = useState(false)

  const labels = useMemo(
    () => ({
      lastName: t('leadForm.lastNameLabel'),
      firstName: t('leadForm.firstNameLabel'),
      phone: t('leadForm.phoneLabel'),
      email: t('leadForm.emailLabel'),
      consent: t('leadForm.consent'),
      lastNamePlaceholder: t('leadForm.lastNamePlaceholder'),
      firstNamePlaceholder: t('leadForm.firstNamePlaceholder'),
      phonePlaceholder: t('leadForm.phonePlaceholder'),
      emailPlaceholder: t('leadForm.emailPlaceholder'),
      consentLine: t('leadForm.consentLine'),
    }),
    [t],
  )

  useEffect(() => {
    const onLead = (event) => {
      setContext(event.detail?.message || '')
      setResult(null)
      setTouched(false)
    }
    window.addEventListener(LEAD_EVENT, onLead)
    return () => window.removeEventListener(LEAD_EVENT, onLead)
  }, [])

  useEffect(() => {
    if (!location.state?.focusLead) return
    const message = location.state.leadMessage || ''
    navigate(location.pathname, { replace: true, state: null })
    window.setTimeout(() => {
      publishLeadMessage(message)
      focusLeadForm()
    }, 80)
  }, [location.pathname, location.state, navigate])

  const valid = isLeadValid(values)

  const handleSubmit = (event) => {
    event.preventDefault()
    setTouched(true)
    if (!valid) return
    const message = buildLeadMessage({
      labels,
      ...values,
      context: context || t('leadForm.defaultContext'),
    })
    setResult(sendLead(message, whatsappNumber))
  }

  return (
    <section
      id={LEAD_FORM_ID}
      className="scroll-mt-28 border-t border-white/10 bg-[#101010] py-14 sm:py-16"
    >
      <div className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
        <div>
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-primary sm:text-xs">
            {t('leadForm.kicker')}
          </p>
          <h2 className="mt-3 max-w-md font-display text-[clamp(2.2rem,6vw,3.5rem)] leading-[0.95] text-white">
            {t('leadForm.title')}
          </h2>
          <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-white/75 sm:text-base">
            {t('leadForm.body')}
          </p>
          <button
            type="button"
            onClick={() => setPopupOpen(true)}
            className="mt-5 font-body text-sm text-white/60 underline decoration-white/30 underline-offset-4 transition hover:text-white"
          >
            {t('leadForm.popupOption')}
          </button>
        </div>

        <div className="min-w-0 border border-border bg-surface p-4 sm:p-6">
          {result ? (
            <div role="status" className="py-2">
              <h3 className="font-display text-3xl tracking-wide text-white">
                {t('leadForm.successTitle')}
              </h3>
              <p className="mt-3 font-body text-sm leading-relaxed text-white/80">
                {result.opened ? t('leadForm.successBody') : t('leadForm.successBlocked')}
              </p>
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center bg-gold px-5 font-body text-xs font-semibold uppercase tracking-widest text-dark transition hover:bg-gold-bright sm:w-auto"
              >
                {t('leadForm.openWhatsapp')}
              </a>
              <button
                type="button"
                onClick={() => {
                  setResult(null)
                  setTouched(false)
                  setValues(emptyLeadValues)
                }}
                className="mt-3 block font-body text-sm text-white/60 underline decoration-white/30 underline-offset-4 hover:text-white"
              >
                {t('leadForm.another')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {context ? (
                <p className="mb-4 border border-primary/30 bg-primary/10 px-3 py-2 font-body text-sm text-white/85">
                  {context}
                </p>
              ) : null}
              <LeadFields
                idPrefix="lead"
                values={values}
                onChange={setValues}
                labels={labels}
              />
              {touched && !valid ? (
                <p role="alert" className="mt-3 font-body text-xs text-primary">
                  {t('leadForm.validation')}
                </p>
              ) : null}
              <button
                type="submit"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center bg-gold px-5 font-body text-xs font-semibold uppercase tracking-widest text-dark transition hover:bg-gold-bright"
              >
                {t('leadForm.submit')}
              </button>
            </form>
          )}
        </div>
      </div>

      {popupOpen ? (
        <WhatsAppLeadModal
          open
          onClose={() => setPopupOpen(false)}
          initialMessage={context}
        />
      ) : null}
    </section>
  )
}
