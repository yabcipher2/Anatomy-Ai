import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Bell, Brain, BellOff, ChevronDown, LogOut, Menu, Search, Settings } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';
import { LanguageSelector } from '../LanguageSelector';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header = ({ onMenuClick }: HeaderProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { logout } = useAuth();
  const [query, setQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/');
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/anatomy/search?q=${encodeURIComponent(term)}` : '/anatomy/search');
  };

  const initial = user?.fullName?.trim().charAt(0).toUpperCase() || 'S';

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050c1a]/85 backdrop-blur-xl">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Mobile menu + brand */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={t('studentDash.chrome.openMenu')}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="hidden min-w-0 items-center gap-2 sm:flex lg:hidden">
          <Brain size={22} className="shrink-0 text-cyan-300" />
          <span className="truncate text-base font-semibold text-white">
            {t('studentDash.brand')}
          </span>
        </div>

        {/* Search */}
        <form onSubmit={submitSearch} className="hidden min-w-0 flex-1 md:block md:max-w-md">
          <label htmlFor="dashboard-search" className="sr-only">
            {t('studentDash.chrome.searchLabel')}
          </label>
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-3 my-auto text-slate-500"
            />
            <input
              id="dashboard-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('studentDash.chrome.searchPlaceholder')}
              className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] ps-9 pe-3 text-sm text-slate-200 placeholder:text-slate-500 transition-colors focus:border-cyan-400/40 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>
        </form>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => navigate('/anatomy/search')}
            aria-label={t('studentDash.chrome.searchLabel')}
            className="grid h-10 w-10 place-items-center rounded-xl text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white md:hidden"
          >
            <Search size={19} />
          </button>

          <LanguageSelector variant="dark" />

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((value) => !value);
                setShowUserMenu(false);
              }}
              aria-expanded={showNotifications}
              aria-haspopup="dialog"
              aria-label={t('studentDash.chrome.notifications')}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <Bell size={19} />
            </button>

            {showNotifications && (
              <>
                <button
                  type="button"
                  aria-hidden="true"
                  tabIndex={-1}
                  onClick={() => setShowNotifications(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <div
                  role="dialog"
                  aria-label={t('studentDash.chrome.notifications')}
                  className="absolute end-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-[#0a1730] p-5 shadow-2xl"
                >
                  <p className="text-sm font-semibold text-white">
                    {t('studentDash.chrome.notifications')}
                  </p>
                  <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-6 text-center">
                    <BellOff size={20} className="text-slate-500" />
                    <p className="text-sm text-slate-300">
                      {t('studentDash.chrome.notificationsEmpty')}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t('studentDash.chrome.notificationsHint')}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Account */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu((value) => !value);
                  setShowNotifications(false);
                }}
                aria-expanded={showUserMenu}
                aria-haspopup="menu"
                aria-label={t('studentDash.chrome.accountMenu')}
                className="flex min-h-[40px] items-center gap-2 rounded-xl border border-white/10 px-1.5 py-1.5 transition-colors hover:border-cyan-400/40"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan-300 to-blue-600 text-sm font-bold text-[#04101f]">
                  {initial}
                </span>
                <span className="hidden max-w-[9rem] truncate text-sm font-medium text-slate-200 sm:block">
                  {user.fullName}
                </span>
                <ChevronDown size={14} className="hidden text-slate-500 sm:block" />
              </button>

              {showUserMenu && (
                <>
                  <button
                    type="button"
                    aria-hidden="true"
                    tabIndex={-1}
                    onClick={() => setShowUserMenu(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />
                  <div
                    role="menu"
                    className="absolute end-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-[#0a1730] shadow-2xl"
                  >
                    <div className="border-b border-white/[0.07] px-4 py-3">
                      <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowUserMenu(false);
                        navigate('/anatomy/progress');
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <Settings size={15} />
                      {t('studentDash.chrome.profile')}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 border-t border-white/[0.07] px-4 py-2.5 text-sm text-slate-300 transition-colors hover:bg-red-500/10 hover:text-red-300"
                    >
                      <LogOut size={15} />
                      {t('studentDash.chrome.signOut')}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};
