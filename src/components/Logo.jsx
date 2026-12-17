const LOGO_SRC = '/logo.png'

const VARIANTS = {
  nav: {
    root: 'inline-flex items-center',
    img: 'h-9 w-auto max-w-[min(52vw,13.5rem)] object-contain object-left sm:h-11 sm:max-w-[15rem]',
  },
  hero: {
    root: 'inline-flex items-center justify-center',
    img: 'h-auto w-[min(88vw,28rem)] max-h-[7.5rem] object-contain sm:max-h-[9rem] md:w-[32rem]',
  },
  loading: {
    root: 'inline-flex items-center justify-center',
    img: 'h-auto w-[min(86vw,30rem)] max-h-[8rem] object-contain sm:max-h-[9.5rem]',
  },
  footer: {
    root: 'inline-flex items-center',
    img: 'h-14 w-auto max-w-[16rem] object-contain sm:h-16',
  },
  badge: {
    root: 'inline-flex items-center',
    img: 'h-7 w-auto object-contain',
  },
}

export function Logo({
  variant = 'nav',
  className = '',
  imgClassName = '',
  alt = 'UNIT PRO Transform Center',
}) {
  const config = VARIANTS[variant] ?? VARIANTS.nav

  return (
    <span className={[config.root, className].filter(Boolean).join(' ')}>
      <img
        src={LOGO_SRC}
        alt={alt}
        className={[config.img, imgClassName].filter(Boolean).join(' ')}
        decoding="async"
        draggable={false}
      />
    </span>
  )
}

/** @deprecated Prefer Logo */
export function LogoWordmark(props) {
  return <Logo {...props} />
}
