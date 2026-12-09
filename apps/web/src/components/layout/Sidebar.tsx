import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Boxes,
  Brain,
  CirclePlay,
  Compass,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';
import { isAdminRole } from '../../lib/adminTopics';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  key: string;
  /** Items without a route are shown as "soon" and are not navigable. */
  to?: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { key: 'overview', to: '/dashboard', icon: LayoutDashboard },
  { key: 'explore', to: '/anatomy/systems', icon: Compass },
  { key: 'myLearning', to: '/anatomy/progress', icon: GraduationCap },
  { key: 'explorer3d', to: '/anatomy/explorer/heart', icon: Boxes },
  { key: 'videoLessons', to: '/anatomy/videos', icon: CirclePlay },
  { key: 'aiTutor', icon: Sparkles },
  { key: 'bookmarks', icon: Bookmark },
  { key: 'history', icon: History },
  { key: 'settings', icon: Settings },
];

/** Management entry, only rendered for an administrator. */
const adminNavItem: NavItem = { key: 'adminTopics', to: '/admin/topics', icon: ShieldCheck };

export const Sidebar = ({ isOpen, onClose, collapsed, onToggleCollapse }: SidebarProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role);
  const { logout } = useAuth();

  // Administrators get the topic management entry right after the overview.
  const items = isAdminRole(role)
    ? [navItems[0], adminNavItem, ...navItems.slice(1)]
    : navItems;

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/');
  };

  const isActive = (item: NavItem) => {
    if (!item.to) return false;
    if (item.to === '/dashboard') return location.pathname === '/dashboard';
    if (item.to.startsWith('/anatomy/explorer')) {
      return location.pathname.startsWith('/anatomy/explorer');
    }
    return location.pathname.startsWith(item.to);
  };

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Mobile drawer backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-[#020617]/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="dashboard-sidebar"
        aria-label={t('studentDash.chrome.primaryNav')}
        className={`dash-sidebar fixed inset-y-0 start-0 z-50 flex w-[272px] flex-col border-e border-white/[0.07] bg-[#060f22] transition-[transform,width] duration-300 ${
          collapsed ? 'lg:w-[86px]' : 'lg:w-[272px]'
        }`}
        data-open={isOpen ? 'true' : 'false'}
      >
        {/* Brand */}
        <div className="flex h-[72px] shrink-0 items-center gap-2 border-b border-white/[0.06] px-4">
          <button
            type="button"
            onClick={() => {
              navigate('/dashboard');
              onClose();
            }}
            className="flex min-w-0 items-center gap-3 rounded-xl text-start"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-600 shadow-[0_0_22px_-6px_rgba(34,211,238,0.8)]">
              <Brain size={18} className="text-[#04101f]" strokeWidth={2.2} />
            </span>
            <span className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block truncate text-[15px] font-semibold leading-tight text-white">
                {t('studentDash.brand')}
              </span>
              <span className="block truncate text-[11px] font-medium uppercase tracking-[0.14em] text-cyan-300/70">
                {t('studentDash.brandTagline')}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('studentDash.chrome.closeMenu')}
            className="ms-auto grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {items.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item);
              const label = t(`studentDash.nav.${item.key}`);
              const disabled = !item.to;

              return (
                <li
                  key={item.key}
                  className="dash-fade"
                  style={{ '--dash-delay': `${60 + index * 45}ms` } as CSSProperties}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.to) return;
                      navigate(item.to);
                      onClose();
                    }}
                    disabled={disabled}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? label : undefined}
                    className={`dash-nav-item group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-medium ${
                      active
                        ? 'bg-cyan-400/10 text-cyan-200 ring-1 ring-inset ring-cyan-400/25'
                        : disabled
                          ? 'cursor-not-allowed text-slate-600'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-cyan-400"
                      />
                    )}
                    <Icon
                      size={18}
                      className={`shrink-0 ${active ? 'text-cyan-300' : 'opacity-90'}`}
                    />
                    <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{label}</span>
                    {disabled && (
                      <span
                        className={`ms-auto shrink-0 rounded-full border border-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 ${
                          collapsed ? 'lg:hidden' : ''
                        }`}
                      >
                        {t('studentDash.nav.soon')}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="shrink-0 space-y-1.5 border-t border-white/[0.06] p-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={
              collapsed ? t('studentDash.chrome.expand') : t('studentDash.chrome.collapse')
            }
            className="dash-nav-item hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-white/[0.05] hover:text-slate-200 lg:flex"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            <span className={collapsed ? 'lg:hidden' : ''}>
              {collapsed ? t('studentDash.chrome.expand') : t('studentDash.chrome.collapse')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="dash-nav-item flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} className="shrink-0" />
            <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{t('common.logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
