import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Brain } from 'lucide-react';
import { LanguageSelector } from '../LanguageSelector';
import { Reveal } from './motion';

export const FooterSection = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const links = [
    { label: t('landing.footerAbout'), to: '/#about' },
    { label: t('landing.footerPrivacy'), to: '/#about' },
    { label: t('landing.footerTerms'), to: '/#about' },
    { label: t('landing.footerContact'), to: 'mailto:support@anatomy-ai.com', external: true },
  ];

  return (
    <footer className="border-t border-white/10 bg-[#020713]">
      <Reveal
        dir="fade"
        className="mx-auto flex max-w-[1400px] flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/20">
            <Brain size={20} />
          </span>
          <div>
            <p className="text-base font-bold text-white">
              Anatomy <span className="text-cyan-400">AI</span>
            </p>
            <p className="text-[11px] text-slate-500">{t('landing.motto')}</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {links.map(({ label, to, external }) =>
            external ? (
              <a
                key={label}
                href={to}
                className="text-xs text-slate-400 transition-colors hover:text-cyan-300 sm:text-sm"
              >
                {label}
              </a>
            ) : (
              <Link
                key={label}
                to={to}
                className="text-xs text-slate-400 transition-colors hover:text-cyan-300 sm:text-sm"
              >
                {label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-4">
          <LanguageSelector variant="dark" />
          <p className="text-[11px] text-slate-500">
            © {currentYear} {t('landing.footerCompany')}
          </p>
        </div>
      </Reveal>
    </footer>
  );
};
