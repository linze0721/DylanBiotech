// src/components/navbar/AdminNavbar.tsx
import { Link, useNavigate } from 'react-router-dom';
import { navbarConfig } from '../../config/navigation';
import { useState, useRef, useEffect } from 'react';
import { FiUser, FiMoon, FiSun, FiLogOut, FiChevronDown, FiEye, FiGrid, FiMenu, FiX } from 'react-icons/fi';
import { useThemeContext } from '../../context/ThemeContext';
import { Button } from '@dylan/ui';
import Calculator from '../common/Calculator';

export interface Breadcrumb {
  name: string;
  href?: string;
}

export interface AdminNavbarProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onToggleMobileMenu: () => void;
  isMobileMenuOpen: boolean;
  breadcrumbs: Breadcrumb[];
  pageTitle: string;
  user?: {
    name: string;
    email: string;
  };
  onLogout?: () => void;
}

export default function AdminNavbar({
  sidebarCollapsed,
  onToggleSidebar,
  onToggleMobileMenu,
  isMobileMenuOpen,
  breadcrumbs,
  pageTitle,
  user,
  onLogout,
}: AdminNavbarProps) {
  const navigate = useNavigate();
  const { mode, toggleColorMode, highContrast, toggleHighContrast } = useThemeContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-user-menu]') && !target.closest('[data-user-menu-button]')) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('accessToken');
      navigate('/admin/login');
    }
  };
  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-border-subtle bg-surface px-4 shadow-sm lg:px-6 w-full transition-all duration-300">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* Toggle Button (Desktop & Mobile) */}
        {/* Desktop: Collapse/Expand */}
        <button
          className={`hidden lg:flex items-center justify-center w-11 h-11 rounded-lg ${navbarConfig.logo.backgroundColor} text-white font-semibold text-base shadow-sm hover:bg-accent transition-all duration-200`}
          onClick={onToggleSidebar}
          title={sidebarCollapsed ? navbarConfig.logo.title.collapsed : navbarConfig.logo.title.expanded}
        >
          {navbarConfig.logo.text}
        </button>

        {/* Mobile: Toggle Sidebar */}
        <button
          className={`flex lg:hidden items-center justify-center w-10 h-10 rounded-lg bg-surface text-text-secondary hover:bg-surface-highlight hover:text-text-primary transition-colors border border-border-subtle`}
          onClick={onToggleMobileMenu}
          title={isMobileMenuOpen ? "Close Menu" : "Open Menu"}
        >
          {isMobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
        </button>

        {/* Breadcrumbs */}
        <div className="hidden md:flex items-center gap-2 text-sm text-text-secondary min-w-0">
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center gap-2">
              {index > 0 && <span className="text-text-secondary">/</span>}
              {crumb.href ? (
                <Link
                  to={crumb.href}
                  className="hover:text-text-primary transition-colors truncate font-medium"
                >
                  {crumb.name}
                </Link>
              ) : (
                <span className="text-text-primary font-semibold truncate">{crumb.name}</span>
              )}
            </div>
          ))}
        </div>

        {/* Page Title (Mobile) */}
        <h1 className="md:hidden text-lg font-semibold text-text-primary truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <Button variant="ghost" className="hidden lg:flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-highlight border border-border-subtle min-h-0 h-auto">
          {navbarConfig.search.icon}
          <span className="text-text-secondary">{navbarConfig.search.placeholder}</span>
        </Button>

        {/* Notifications */}
        <Button variant="ghost" className="relative btn-icon-ghost min-h-0 h-auto p-2 border-none">
          {navbarConfig.notifications.icon}
          {navbarConfig.notifications.showBadge && (
            <span className={`absolute top-2 right-2 w-2 h-2 ${navbarConfig.notifications.badgeColor} rounded-full ring-2 ring-surface`}></span>
          )}
        </Button>

        {/* User profile */}
        <div className="relative pl-3 border-l border-border-subtle ml-2">
          <button
            ref={buttonRef}
            data-user-menu-button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`flex items-center gap-2 rounded-lg p-1 transition-colors ${menuOpen ? 'bg-surface-highlight' : 'hover:bg-surface-highlight'}`}
          >
            <div className={`h-9 w-9 rounded-full ${navbarConfig.user.avatar.backgroundColor} text-white flex items-center justify-center text-sm font-semibold shadow-sm ring-1 ring-border-subtle`}>
              {user?.name?.[0]?.toUpperCase() || navbarConfig.user.avatar.initial}
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-sm font-semibold text-text-primary leading-tight">{user?.name || navbarConfig.user.name}</div>
              <div className="text-xs text-text-secondary">{user?.email ? 'Admin' : navbarConfig.user.role}</div>
            </div>
            <FiChevronDown className={`ml-1 text-text-secondary transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* User Menu Popover */}
          {menuOpen && (
            <div
              data-user-menu
              className="absolute right-0 top-full mt-2 w-64 bg-surface rounded-2xl shadow-xl border border-border-subtle p-2 transform transition-all duration-200 origin-top-right animate-in fade-in zoom-in-95 z-50"
            >
              <div className="flex items-center gap-3 p-3 mb-2 bg-surface-highlight rounded-xl border border-border-subtle">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center font-bold text-white text-lg">
                  {user?.name?.[0]?.toUpperCase() || 'A'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-text-primary truncate">{user?.name || 'Admin User'}</div>
                  <div className="text-xs text-text-secondary truncate">{user?.email || 'admin@roguethread.com'}</div>
                </div>
              </div>

              <div className="space-y-1">
                <Button
                  variant="ghost"
                  onClick={() => {
                    navigate('/admin/profile');
                    setMenuOpen(false);
                  }}
                  className="menu-item min-h-0 h-auto border-none w-full !justify-start"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-100 transition-colors dark:bg-blue-900/30 dark:text-blue-400">
                    <FiUser className="text-lg" />
                  </div>
                  Profile Settings
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowCalculator(!showCalculator);
                    setMenuOpen(false);
                  }}
                  className="menu-item min-h-0 h-auto border-none w-full !justify-start"
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-100 transition-colors dark:bg-indigo-900/30 dark:text-indigo-400">
                    <FiGrid className="text-lg" />
                  </div>
                  Calculator
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => {
                    toggleColorMode();
                  }}
                  className="menu-item min-h-0 h-auto border-none w-full !justify-start"
                >
                  <div className={`w-8 h-8 rounded-lg ${mode === 'dark' ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-amber-50 text-amber-600'} flex items-center justify-center group-hover:bg-opacity-80 transition-colors`}>
                    {mode === 'dark' ? <FiMoon className="text-lg" /> : <FiSun className="text-lg" />}
                  </div>
                  <div className="flex-1 text-left">
                    {mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </div>
                  <div className={`w-9 h-5 rounded-full p-0.5 transition-colors ${mode === 'dark' ? 'bg-primary' : 'bg-slate-200'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${mode === 'dark' ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => {
                    toggleHighContrast();
                  }}
                  className="menu-item min-h-0 h-auto border-none w-full !justify-start"
                >
                  <div className={`w-8 h-8 rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400 flex items-center justify-center group-hover:bg-opacity-80 transition-colors`}>
                    <FiEye className="text-lg" />
                  </div>
                  <div className="flex-1 text-left">
                    High Contrast
                  </div>
                  <div className={`w-9 h-5 rounded-full p-0.5 transition-colors ${highContrast ? 'bg-primary' : 'bg-slate-200'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${highContrast ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                </Button>

                <div className="my-1.5 h-px bg-border-subtle" />

                <Button
                  variant="ghost"
                  onClick={() => {
                    if (window.confirm('Log out?')) handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 min-h-0 h-auto border-none dark:text-rose-400 dark:hover:bg-rose-900/20 !justify-start"
                >
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-rose-100 transition-colors dark:bg-rose-900/30 dark:text-rose-400">
                    <FiLogOut className="text-lg" />
                  </div>
                  Sign Out
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      {showCalculator && <Calculator onClose={() => setShowCalculator(false)} />}
    </header>
  );
}

