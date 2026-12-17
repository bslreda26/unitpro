import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useContact } from '../context/ContactContext.jsx'
import { LeadFields } from './LeadFields.jsx'
import { buildLeadMessage, emptyLeadValues, isLeadValid, sendLead } from '../utils/lead.js'

export function WhatsAppLeadModal({ open, onClose, initialMessage = '' }) {
  const { t } = useI18n()
  const { whatsappNumber } = useContact()
  const [values, setValues] = useState(emptyLeadValues)
  const [touched, setTouched] = useState(false)
  const [result, setResult] = useState(null)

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

  const valid = isLeadValid(values)

  const handleSubmit = (event) => {
    event.preventDefault()
    setTouched(true)
    if (!valid) return
    const message = buildLeadMessage({
      labels,
      ...values,
      context: initialMessage.trim() || t('leadForm.defaultContext'),
    })
    setResult(sendLead(message, whatsappNumber))
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            className="fixed inset-0 z-[90] bg-black/70"
            aria-label={t('leadForm.close')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-popup-title"
            className="fixed inset-x-0 bottom-0 z-[100] max-h-[min(92dvh,40rem)] overflow-y-auto overscroll-contain rounded-t-2xl border border-border bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[92vw] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-none sm:p-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="lead-popup-title" className="font-display text-3xl tracking-wide text-white">
                {t('leadForm.title')}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-dark/30 text-white/80 hover:text-white"
                aria-label={t('leadForm.close')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {result ? (
              <div role="status" className="mt-4">
                <p className="font-body text-sm leading-relaxed text-white/80">
                  {result.opened ? t('leadForm.successBody') : t('leadForm.successBlocked')}
                </p>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center bg-gold px-5 font-body text-xs font-semibold uppercase tracking-widest text-dark transition hover:bg-gold-bright"
                >
                  {t('leadForm.openWhatsapp')}
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4" noValidate>
                <LeadFields
                  idPrefix="lead-popup"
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
                  className="mt-4 inline-flex h-11 w-full items-center justify-center bg-gold px-5 font-body text-xs font-semibold uppercase tracking-widest text-dark transition hover:bg-gold-bright"
                >
                  {t('leadForm.submit')}
                </button>
              </form>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
