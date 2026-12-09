import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Brain, ChevronDown, Menu, X } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import {
  LandingHeroAdvanced,
  AnatomySystemsGrid,
  LearningJourney,
  FeaturesGrid,
  ProgressSection,
  CTABottom,
  FooterSection,
} from '../components/landing';

type NavItem = { labelKey: string; href?: string; to?: string; chevron?: boolean };

const navItems: NavItem[] = [
  { labelKey: 'nav.home', href: '#top' },
  { labelKey: 'nav.systems', href: '#systems', chevron: true },
  { labelKey: 'nav.learning', href: '#learning', chevron: true },
  { labelKey: 'nav.explorer', to: '/anatomy/explorer/heart' },
  { labelKey: 'nav.videos', to: '/anatomy/topics' },
  { labelKey: 'nav.about', href: '#about' },
];

export const LandingPage = () => {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass =
    'landing-nav-link inline-flex items-center gap-1 text-[13px] font-medium text-slate-300 transition-colors hover:text-cyan-300';
  const navEnter = (index: number) =>
    ({ '--enter-delay': `${140 + index * 55}ms` }) as CSSProperties;

  return (
    <div className="landing-scope min-h-screen bg-[#030a18]">
      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ${
          scrolled
            ? 'border-white/10 bg-[#040c1b]/95 shadow-2xl shadow-black/50'
            : 'border-white/[0.06] bg-[#050e20]/80'
        }`}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              to="/"
              className="landing-enter flex items-center gap-2.5"
              aria-label="Anatomy AI"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#1a4a8f] to-[#08203f] text-cyan-300 shadow-lg shadow-blue-900/40 ring-1 ring-cyan-400/30 transition-transform duration-500 hover:scale-105">
                <Brain size={20} />
              </span>
              <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                Anatomy <span className="text-cyan-400">AI</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-6 lg:flex">
              {navItems.map(({ labelKey, href, to, chevron }, index) =>
                href ? (
                  <a
                    key={labelKey}
                    href={href}
                    className={`landing-enter ${navLinkClass}`}
                    style={navEnter(index)}
                  >
                    {t(labelKey)}
                    {chevron && <ChevronDown size={13} className="mt-0.5 opacity-60" />}
                  </a>
                ) : (
                  <Link
                    key={labelKey}
                    to={to!}
                    className={`landing-enter ${navLinkClass}`}
                    style={navEnter(index)}
                  >
                    {t(labelKey)}
                    {chevron && <ChevronDown size={13} className="mt-0.5 opacity-60" />}
                  </Link>
                )
              )}
            </nav>

            <div
              className="landing-enter flex items-center gap-2 sm:gap-3"
              style={{ ['--enter-delay' as string]: '460ms' }}
            >
              <LanguageSelector variant="dark" />
              <span aria-hidden className="hidden h-5 w-px bg-white/10 sm:block" />
              <Link
                to="/login"
                className="landing-press hidden min-h-[38px] items-center rounded-lg border border-white/20 px-4 py-2 text-[13px] font-medium text-slate-200 transition-colors hover:border-white/35 hover:bg-white/5 sm:inline-flex"
              >
                {t('common.login')}
              </Link>
              <Link
                to="/register"
                className="landing-press hidden min-h-[38px] items-center rounded-lg bg-[#2563eb] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#3b82f6] sm:inline-flex"
              >
                {t('common.register')}
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="grid h-10 w-10 place-items-center rounded-lg text-slate-200 transition-colors hover:bg-white/5 lg:hidden"
                aria-label={t('nav.menu')}
                aria-expanded={mobileMenuOpen}
                aria-controls="landing-mobile-nav"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div id="landing-mobile-nav" className="landing-drawer lg:hidden">
              <nav className="flex flex-col gap-1 border-t border-white/10 py-3">
                {navItems.map(({ labelKey, href, to }) =>
                  href ? (
                    <a
                      key={labelKey}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-cyan-300"
                    >
                      {t(labelKey)}
                    </a>
                  ) : (
                    <Link
                      key={labelKey}
                      to={to!}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-cyan-300"
                    >
                      {t(labelKey)}
                    </Link>
                  )
                )}
                <div className="mt-2 flex gap-2 border-t border-white/10 pt-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="landing-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200"
                  >
                    {t('common.login')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="landing-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white"
                  >
                    {t('common.register')}
                  </Link>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      <main>
        <LandingHeroAdvanced />

        <section id="systems" className="relative bg-[#030a18] pb-2 pt-9 lg:pt-10">
          <div className="mx-auto grid max-w-[1400px] gap-3 px-4 sm:px-6 lg:gap-4 lg:px-8 xl:grid-cols-[1.5fr_1fr]">
            <AnatomySystemsGrid />
            <div id="learning" className="h-full scroll-mt-20">
              <LearningJourney />
            </div>
          </div>
        </section>

        <section id="features" className="relative bg-[#030a18] py-3 lg:py-4">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <FeaturesGrid />
          </div>
        </section>

        <section
          id="about"
          className="relative scroll-mt-16 border-y border-white/10 bg-[linear-gradient(100deg,#04101f_0%,#061a34_50%,#0a2a52_100%)] py-5"
        >
          <div className="mx-auto grid max-w-[1400px] gap-6 px-4 sm:px-6 lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-8 lg:px-8">
            <ProgressSection />
            <CTABottom />
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
};
