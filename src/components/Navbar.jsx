import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useOpenLead } from '../utils/lead.js'
import { Logo } from './Logo.jsx'

const NAV_LINKS = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.classes', to: '/classes' },
  { key: 'nav.subscriptions', to: '/subscriptions' },
]

function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  return scrolled
}

function DesktopNav({ hovered, setHovered }) {
  const { t } = useI18n()
  return (
    <nav className="hidden items-center justify-center gap-10 md:flex">
      {NAV_LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === '/'}
          className={({ isActive }) =>
            [
              'relative py-2 font-body text-[11px] uppercase tracking-widest text-white/90 transition-colors',
              isActive ? 'text-white' : 'hover:text-white',
            ].join(' ')
          }
          onMouseEnter={() => setHovered(link.to)}
          onMouseLeave={() => setHovered(null)}
        >
          {({ isActive }) => (
            <>
              <span>{t(link.key)}</span>
              {(hovered === link.to || (hovered == null && isActive)) && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-primary"
                  transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function MobileQuickLinks() {
  const { t } = useI18n()
  return (
    <nav className="flex items-center gap-1 md:hidden">
      {NAV_LINKS.filter((link) => link.to !== '/').map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            [
              'inline-flex min-h-[34px] items-center rounded-sm border px-2 py-1 font-body text-[9px] font-semibold uppercase tracking-wide transition-colors min-[380px]:px-2.5 min-[380px]:text-[10px]',
              isActive
                ? 'border-primary/50 bg-primary/15 text-primary'
                : 'border-white/20 bg-white/[0.03] text-white/85 hover:text-white',
            ].join(' ')
          }
        >
          {t(link.key)}
        </NavLink>
      ))}
    </nav>
  )
}

export function Navbar() {
  const scrolled = useScrolled(10)
  const [hovered, setHovered] = useState(null)
  const { t } = useI18n()
  const openLead = useOpenLead()

  return (
    <header
      className={[
        'fixed left-0 right-0 top-0 z-50 w-full border-b border-transparent',
        scrolled ? 'bg-dark/95 backdrop-blur supports-[backdrop-filter]:bg-dark/95' : 'bg-transparent',
      ].join(' ')}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:h-20 sm:px-6">
        <div className="flex min-w-0 items-center">
          <NavLink
            to="/"
            className="group inline-flex min-h-[44px] min-w-0 items-center py-1"
            aria-label="UNIT PRO Transform Center — Home"
          >
            <Logo variant="nav" />
          </NavLink>
        </div>

        <div className="hidden flex-1 justify-center md:flex">
          <DesktopNav hovered={hovered} setHovered={setHovered} />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <MobileQuickLinks />

          <button
            type="button"
            onClick={() => openLead()}
            className="hidden min-h-11 max-w-[12rem] items-center justify-center bg-gold px-3 text-center font-body text-[10px] font-semibold uppercase leading-tight tracking-wide text-dark transition hover:bg-gold-bright md:inline-flex"
          >
            {t('nav.joinNow')}
          </button>

        </div>
      </div>
    </header>
  )
}

