import { useNavigate } from 'react-router-dom'
import { getWhatsAppUrl } from './whatsapp.js'

export const LEAD_FORM_ID = 'inscription'
export const LEAD_EVENT = 'unitpro:lead'

export const emptyLeadValues = {
  lastName: '',
  firstName: '',
  phone: '',
  email: '',
  consent: false,
}
const PHONE_PREFIX = '+225'

export function normalizePhone(value) {
  return String(value || '').replace(/[^\d]/g, '')
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

export function isLeadValid({ lastName, firstName, email, phone, consent }) {
  return (
    lastName.trim().length >= 2 &&
    firstName.trim().length >= 2 &&
    isValidEmail(email) &&
    normalizePhone(phone).length >= 8 &&
    consent === true
  )
}

export function buildLeadMessage({ labels, lastName, firstName, email, phone, context }) {
  return [
    context?.trim(),
    `${labels.lastName}: ${lastName.trim()}`,
    `${labels.firstName}: ${firstName.trim()}`,
    `${labels.phone}: ${PHONE_PREFIX}${normalizePhone(phone)}`,
    `${labels.email}: ${email.trim()}`,
    labels.consentLine,
  ]
    .filter(Boolean)
    .join('\n')
}

const FALLBACK_WHATSAPP = '2250702604309'

/** Opens WhatsApp and reports whether the browser actually handed the message off. */
export function sendLead(message, number = '') {
  const digits = String(number || '').replace(/[^\d]/g, '') || FALLBACK_WHATSAPP
  const url = getWhatsAppUrl(message, digits)
  const popup = window.open(url, '_blank', 'noopener,noreferrer')
  const opened = Boolean(popup)
  return { url, opened }
}

export function publishLeadMessage(message = '') {
  window.dispatchEvent(new CustomEvent(LEAD_EVENT, { detail: { message } }))
}

export function focusLeadForm() {
  const el = document.getElementById(LEAD_FORM_ID)
  if (!el) return false
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const field = el.querySelector('input:not([type="checkbox"]), textarea')
  window.setTimeout(() => field?.focus({ preventScroll: true }), 450)
  return true
}

export function useOpenLead() {
  const navigate = useNavigate()
  return (message = '') => {
    publishLeadMessage(message)
    if (!focusLeadForm()) {
      navigate('/', { state: { focusLead: true, leadMessage: message } })
    }
  }
}
