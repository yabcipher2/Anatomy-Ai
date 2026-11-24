import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, BarChart3, Search, Home, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../common/Button';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = ({ isOpen = true, onClose }: SidebarProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  if (!isAuthenticated) return null;

  const menuItems = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: Home },
    { path: '/systems', label: t('nav.systems'), icon: BookOpen },
    { path: '/search', label: t('nav.search'), icon: Search },
    { path: '/progress', label: t('nav.progress'), icon: BarChart3 },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 lg:hidden z-30"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-lg lg:shadow-none w-64 pt-20 overflow-y-auto transition-transform duration-200 z-40 lg:z-0 lg:relative lg:pt-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <nav className="px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  onClose?.();
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-150 ${
                  active
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={handleLogout}
            className="flex items-center justify-center gap-2"
          >
            <LogOut size={18} />
            {t('common.logout')}
          </Button>
        </div>
      </aside>
    </>
  );
};
