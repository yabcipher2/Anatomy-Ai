import { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
  /**
   * `student` (default) paints the deep navy canvas every signed-in page uses:
   * dashboard, Explore Anatomy, My Learning and the 3D explorer. `light` is kept
   * only as an escape hatch for any future non-student surface.
   */
  tone?: 'light' | 'student';
}

const COLLAPSE_KEY = 'anatomy_sidebar_collapsed';

export const MainLayout = ({ children, tone = 'student' }: MainLayoutProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(COLLAPSE_KEY) === 'true';
  });

  const toggleCollapse = () => {
    setCollapsed((value) => {
      const next = !value;
      window.localStorage.setItem(COLLAPSE_KEY, String(next));
      return next;
    });
  };

  return (
    <div className="dash-scope min-h-screen bg-[#050c1a] text-slate-100">
      <Sidebar
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
      />

      <div
        className={`flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ${
          collapsed ? 'lg:ps-[86px]' : 'lg:ps-[272px]'
        }`}
      >
        <Header onMenuClick={() => setMobileOpen(true)} />

        <main
          className={`min-w-0 flex-1 ${
            tone === 'student' ? 'bg-[#050c1a]' : 'bg-slate-50 text-slate-900'
          }`}
        >
          <div
            className={
              tone === 'student'
                ? 'mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8'
                : 'mx-auto w-full max-w-[1440px] px-4 py-8 md:px-6'
            }
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
