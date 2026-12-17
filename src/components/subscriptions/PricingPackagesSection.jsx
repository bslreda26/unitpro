import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Gift, Sparkles } from 'lucide-react'
import { useInView } from 'react-intersection-observer'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { fetchPublicPlans } from '../../api/subscriptionPlans.api.js'
import { useOpenLead } from '../../utils/lead.js'

const TAB_KEYS = ['membership', 'groupClasses', 'personalTraining']

function mapPlan(plan) {
  return {
    key: plan.planKey ?? plan.id,
    name: plan.name ?? '',
    subtitle: plan.subtitle ?? '',
    description: plan.subtitle ?? '',
    bestFor: plan.bestFor ?? '',
    price: plan.price,
    suffix: plan.suffix ?? '',
    features: plan.features ?? [],
    cta: {
      label: plan.cta?.label ?? '',
      variant: plan.cta?.variant,
    },
    featured: plan.featured,
    noCommitment: plan.category === 'membership' || plan.category === 'day_pass',
  }
}

const money = new Intl.NumberFormat('fr-FR')

function formatFcfa(n) {
  return money.format(Number(n) || 0)
}

function PriceRow({ price, suffix = '' }) {
  return (
    <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1 border-t border-white/10 pt-4">
      <span className="font-display text-[clamp(1.65rem,3.8vw,2.35rem)] leading-none tracking-[0.04em] text-white tabular-nums">
        {formatFcfa(price)}
      </span>
      <span className="pb-0.5 font-body text-[9px] font-semibold uppercase tracking-widest text-white/75 sm:text-[10px]">
        FCFA
      </span>
      {suffix ? (
        <span className="pb-0.5 font-body text-[9px] font-semibold uppercase tracking-widest text-white/55 sm:text-[10px]">
          {suffix}
        </span>
      ) : null}
    </div>
  )
}

const PRIMARY_PLAN_KEYS = ['unlimited-studio', 'premium-coaching', 'vip-transformation']

function PlanTitle({ name }) {
  const words = String(name || '')
    .split(/\s+/)
    .filter(Boolean)
  return (
    <h3 className="mt-1 font-display text-[clamp(1.6rem,3vw,2.15rem)] leading-[0.92] text-white">
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="block">
          {word}
        </span>
      ))}
    </h3>
  )
}

function MembershipPlanCard({ item, isFeatured, labels, onSelect }) {
  const base =
    'relative flex h-full min-w-0 flex-col border border-border bg-surface p-4 sm:p-5 md:p-6'
  const featured =
    'border-gold/70 bg-[#1A1408] shadow-[0_30px_90px_rgba(224,177,90,0.12)] ring-1 ring-gold/30'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className={[base, isFeatured ? featured : ''].join(' ')}
    >
      {isFeatured ? <div className="absolute left-0 top-0 h-[3px] w-full bg-gold" /> : null}

      <div className="relative flex min-w-0 flex-1 flex-col">
        {isFeatured ? (
          <span className="mb-3 inline-flex w-fit bg-gold px-2 py-1 font-body text-[10px] font-bold uppercase tracking-widest text-dark">
            {labels.recommended}
          </span>
        ) : null}
        <PlanTitle name={item.name} />
        {item.subtitle ? (
          <p className="mt-1 font-body text-[11px] text-white/65 sm:text-xs">{item.subtitle}</p>
        ) : null}

        <PriceRow price={item.price} suffix={item.suffix} />

        {item.noCommitment ? (
          <p className="mt-2 font-body text-[11px] font-semibold uppercase tracking-widest text-gold">
            {labels.noCommitment}
          </p>
        ) : null}

        <ul className="mt-4 flex-1 space-y-2 sm:mt-5">
          {(item.features ?? []).slice(0, 4).map((f) => (
            <li key={f} className="flex items-start gap-2">
              <div className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center bg-primary/15">
                <Check className="h-3 w-3 text-primary" />
              </div>
              <span className="font-body text-[11px] leading-snug text-white/85 sm:text-sm">{f}</span>
            </li>
          ))}
        </ul>

        {item.difference ? (
          <p className="mt-4 font-body text-[11px] leading-snug text-white/70 sm:text-xs">
            {item.difference}
          </p>
        ) : null}

        {item.bestFor ? (
          <p className="mt-4 font-body text-[11px] leading-snug text-white/60 sm:text-xs">
            <span className="font-semibold uppercase tracking-wider text-primary/90">
              {labels.bestFor}
            </span>{' '}
            {item.bestFor}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => onSelect(item.name)}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center border border-white/80 bg-white px-3 font-body text-[10px] font-semibold uppercase tracking-widest text-dark transition hover:bg-gold"
        >
          {labels.choosePlan}
        </button>
      </div>
    </motion.article>
  )
}

function PackageCard({ item, bookLabel, onSelect }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="flex h-full min-w-0 flex-col border border-border bg-[#101010] p-4 sm:p-5 md:p-6"
    >
      <PlanTitle name={item.name} />
      {item.description ? (
        <p className="mt-2 font-body text-[11px] leading-snug text-white/70 sm:text-sm">
          {item.description}
        </p>
      ) : null}
      {item.price != null ? <PriceRow price={item.price} suffix={item.suffix} /> : null}
      <button
        type="button"
        onClick={() => onSelect(item.name)}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center border border-white/80 bg-white px-3 font-body text-[10px] font-semibold uppercase tracking-widest text-dark transition hover:bg-gold"
      >
        {bookLabel}
      </button>
    </motion.article>
  )
}

function OfferCard({ item }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-full flex-col border border-primary/30 bg-primary/5 p-5 sm:p-6"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15">
        <Gift className="h-5 w-5 text-primary" />
      </div>
      <h3 className="mt-4 font-display text-xl tracking-wide text-white">{item.name}</h3>
      {item.description ? (
        <p className="mt-2 font-body text-sm leading-relaxed text-white/75">{item.description}</p>
      ) : null}
    </motion.article>
  )
}

export function PricingPackagesSection() {
  const { dict, t } = useI18n()
  const { ref, inView } = useInView({ threshold: 0.08, triggerOnce: true })
  const [activeTab, setActiveTab] = useState('membership')
  const openLead = useOpenLead()
  const [allPlans, setAllPlans] = useState([])

  useEffect(() => {
    let cancelled = false
    fetchPublicPlans()
      .then((data) => {
        if (!cancelled) setAllPlans(data)
      })
      .catch(() => {
        if (!cancelled) setAllPlans([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const hp = dict.homePricing ?? {}
  const tabs = hp.tabs ?? {}

  const byCategory = useMemo(() => {
    const grouped = {}
    for (const plan of allPlans) {
      grouped[plan.category] ??= []
      grouped[plan.category].push(mapPlan(plan))
    }
    return grouped
  }, [allPlans])

  const dayPass = byCategory.day_pass?.[0]
  const plans = byCategory.membership ?? []
  const groupItems = byCategory.group_class ?? []
  const ptItems = byCategory.personal_training ?? []
  const offers = byCategory.special_offer ?? []

  const labels = useMemo(
    () => ({
      choosePlan: t('homePricing.choosePlan'),
      bestFor: t('homePricing.bestFor'),
      bookNow: t('homePricing.choosePlan'),
      recommended: t('homePricing.recommended'),
      noCommitment: t('homePricing.noCommitment'),
    }),
    [t],
  )

  const tabLabels = useMemo(
    () => ({
      membership: tabs.membership ?? t('homePricing.tabs.membership'),
      groupClasses: tabs.groupClasses ?? t('homePricing.tabs.groupClasses'),
      personalTraining: tabs.personalTraining ?? t('homePricing.tabs.personalTraining'),
    }),
    [tabs, t],
  )

  const openOffer = (name) => {
    openLead(t('whatsapp.plan').replace('{plan}', name))
  }

  const membershipItems = useMemo(() => {
    const list = plans.map((item) => ({ ...item }))
    if (dayPass) list.push({ ...dayPass, featured: false })
    return list
  }, [dayPass, plans])

  const primaryPlans = PRIMARY_PLAN_KEYS.map((key) =>
    membershipItems.find((item) => item.key === key),
  ).filter(Boolean)
  const secondaryPlans = membershipItems.filter((item) => !PRIMARY_PLAN_KEYS.includes(item.key))

  return (
    <section id="packages" ref={ref} className="relative bg-dark py-10 sm:py-16 md:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          <div className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-primary sm:text-[12px] sm:tracking-[0.26em]">
            {t('homePricing.label')}
          </div>
          <h2 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(1.75rem,7vw,3.5rem)] leading-[0.95] text-white">
            {t('homePricing.title')}
          </h2>
        </motion.div>

        <div
          className="mt-8 sm:mt-12"
          role="tablist"
          aria-label={t('homePricing.title')}
        >
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {TAB_KEYS.map((key) => {
              const active = activeTab === key
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(key)}
                  className={[
                    'min-h-11 px-4 font-body text-[10px] font-semibold uppercase leading-tight tracking-wide transition sm:min-h-12 sm:px-5 sm:text-xs sm:tracking-widest',
                    active
                      ? 'bg-primary text-white'
                      : 'border border-white/25 bg-transparent text-white/80 hover:border-primary/50 hover:text-white',
                  ].join(' ')}
                >
                  {tabLabels[key]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-8 min-h-[200px] sm:mt-12 sm:min-h-[280px]" role="tabpanel">
          <AnimatePresence mode="wait">
            {activeTab === 'membership' ? (
              <motion.div
                key="membership"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-3">
                  {primaryPlans.map((item) => (
                    <MembershipPlanCard
                      key={item.key ?? item.name}
                      item={item}
                      isFeatured={Boolean(item.featured)}
                      labels={labels}
                      onSelect={openOffer}
                    />
                  ))}
                </div>
                <p className="mx-auto mt-6 max-w-3xl text-center font-body text-sm leading-relaxed text-white/75">
                  {t('homePricing.premiumVsVip')}
                </p>
                {secondaryPlans.length > 0 ? (
                  <div className="mt-10 border-t border-white/10 pt-8">
                    <h3 className="text-center font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
                      {t('homePricing.otherPlans')}
                    </h3>
                    <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                      {secondaryPlans.map((item) => (
                        <MembershipPlanCard
                          key={item.key ?? item.name}
                          item={item}
                          isFeatured={false}
                          labels={labels}
                          onSelect={openOffer}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </motion.div>
            ) : null}

            {activeTab === 'groupClasses' ? (
              <motion.div
                key="groupClasses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                {groupItems.map((item) => (
                  <PackageCard
                    key={item.key}
                    item={item}
                    bookLabel={labels.bookNow}
                    onSelect={openOffer}
                  />
                ))}
              </motion.div>
            ) : null}

            {activeTab === 'personalTraining' ? (
              <motion.div
                key="personalTraining"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                {ptItems.map((item) => (
                  <PackageCard
                    key={item.key}
                    item={item}
                    bookLabel={labels.bookNow}
                    onSelect={openOffer}
                  />
                ))}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {offers.length > 0 ? (
          <div className="mt-14 border-t border-white/10 pt-12 sm:mt-16">
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="text-center font-display text-xl text-white sm:text-3xl">
                {hp.specialOffers?.label}
              </h3>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {offers.map((item) => (
                <OfferCard key={item.key} item={item} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => openLead()}
            className="inline-flex min-h-12 w-full max-w-md items-center justify-center bg-gold px-6 font-body text-xs font-semibold uppercase tracking-widest text-dark transition hover:bg-gold-bright sm:w-auto sm:px-8"
          >
            {t('homePricing.cta')}
          </button>
        </div>
      </div>
    </section>
  )
}
