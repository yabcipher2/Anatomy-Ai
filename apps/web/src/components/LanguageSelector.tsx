import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Globe } from 'lucide-react';

const languages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ' },
  { code: 'om', name: 'Afaan Oromo', nativeName: 'Afaan Oromoo' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
];

interface LanguageSelectorProps {
  variant?: 'light' | 'dark';
}

export const LanguageSelector = ({ variant = 'light' }: LanguageSelectorProps) => {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);

  const isDark = variant === 'dark';

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
  }, [i18n.language]);

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code);
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = code;
    setOpen(false);
  };

  const current = languages.find((l) => l.code === i18n.language) ?? languages[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('common.language')}
        className={
          isDark
            ? 'flex min-h-[40px] items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition-colors hover:border-white/25 hover:text-white'
            : 'flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100'
        }
      >
        <Globe size={16} />
        <span className="hidden sm:inline">{current.nativeName}</span>
        <ChevronDown size={13} className="opacity-60" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="listbox"
            className={`absolute end-0 z-50 mt-2 w-48 overflow-hidden rounded-lg border shadow-xl ${
              isDark ? 'border-white/10 bg-[#0a1730]' : 'border-gray-200 bg-white'
            }`}
          >
            {languages.map((lang) => {
              const active = i18n.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => changeLanguage(lang.code)}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-2 text-start text-sm transition-colors ${
                    isDark
                      ? active
                        ? 'bg-cyan-500/10 text-cyan-300'
                        : 'text-slate-300 hover:bg-white/5'
                      : active
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {lang.nativeName}
                  {active && <Check size={14} />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
