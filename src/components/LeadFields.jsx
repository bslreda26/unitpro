import { normalizePhone } from '../utils/lead.js'

const PHONE_PREFIX = '+225'

const inputClass =
  'h-11 w-full border border-border bg-dark/40 px-3 font-body text-sm text-white outline-none transition focus:border-primary'

export function LeadFields({ values, onChange, labels, idPrefix, disabled = false }) {
  const set = (key) => (event) => {
    const next = key === 'consent' ? event.target.checked : event.target.value
    onChange({ ...values, [key]: key === 'phone' ? normalizePhone(next) : next })
  }

  return (
    <div className="space-y-3">
      <label className="block" htmlFor={`${idPrefix}-last-name`}>
        <span className="mb-1 block font-body text-[11px] font-semibold uppercase tracking-widest text-white/75">
          {labels.lastName}
        </span>
        <input
          id={`${idPrefix}-last-name`}
          name="family-name"
          type="text"
          autoComplete="family-name"
          required
          disabled={disabled}
          value={values.lastName}
          onChange={set('lastName')}
          className={inputClass}
          placeholder={labels.lastNamePlaceholder}
        />
      </label>

      <label className="block" htmlFor={`${idPrefix}-first-name`}>
        <span className="mb-1 block font-body text-[11px] font-semibold uppercase tracking-widest text-white/75">
          {labels.firstName}
        </span>
        <input
          id={`${idPrefix}-first-name`}
          name="given-name"
          type="text"
          autoComplete="given-name"
          required
          disabled={disabled}
          value={values.firstName}
          onChange={set('firstName')}
          className={inputClass}
          placeholder={labels.firstNamePlaceholder}
        />
      </label>

      <label className="block" htmlFor={`${idPrefix}-phone`}>
        <span className="mb-1 block font-body text-[11px] font-semibold uppercase tracking-widest text-white/75">
          {labels.phone}
        </span>
        <div className="flex h-11 w-full border border-border bg-dark/40 focus-within:border-primary">
          <span className="inline-flex items-center border-r border-border px-3 font-body text-sm font-semibold text-white/80">
            {PHONE_PREFIX}
          </span>
          <input
            id={`${idPrefix}-phone`}
            name="tel"
            type="tel"
            autoComplete="tel-national"
            inputMode="numeric"
            required
            disabled={disabled}
            value={values.phone}
            onChange={set('phone')}
            className="h-full w-full bg-transparent px-3 font-body text-sm text-white outline-none"
            placeholder={labels.phonePlaceholder}
          />
        </div>
      </label>

      <label className="block" htmlFor={`${idPrefix}-email`}>
        <span className="mb-1 block font-body text-[11px] font-semibold uppercase tracking-widest text-white/75">
          {labels.email}
        </span>
        <input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={disabled}
          value={values.email}
          onChange={set('email')}
          className={inputClass}
          placeholder={labels.emailPlaceholder}
        />
      </label>

      <label className="flex items-start gap-3 pt-1" htmlFor={`${idPrefix}-consent`}>
        <input
          id={`${idPrefix}-consent`}
          name="consent"
          type="checkbox"
          required
          disabled={disabled}
          checked={values.consent}
          onChange={set('consent')}
          className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
        />
        <span className="font-body text-sm leading-snug text-white/80">{labels.consent}</span>
      </label>
    </div>
  )
}
