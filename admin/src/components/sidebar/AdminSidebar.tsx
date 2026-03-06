// src/components/sidebar/AdminSidebar.tsx
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  FiChevronDown,
  FiChevronRight,
} from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@dylan/ui';

export interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
  children?: NavItem[];
  requireSuperAdmin?: boolean;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

export interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  navGroups: NavGroup[];
  onToggleCollapse?: (collapsed: boolean) => void;
  collapsed?: boolean;
  onExpandSidebar?: () => void;
}

export default function AdminSidebar({
  isOpen,
  onClose,
  navGroups,
  collapsed: externalCollapsed,
}: AdminSidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [internalCollapsed] = useState(false);
  const [mindMapOpen, setMindMapOpen] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();


  // Use external collapsed state if provided, otherwise use internal
  const sidebarCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;


  // Auto-expand active menu items
  useEffect(() => {
    navGroups.forEach(group => {
      group.items.forEach((item) => {
        if (item.children) {
          const active = item.href === '/admin'
            ? location.pathname === '/admin'
            : location.pathname.startsWith(item.href);
          if (active && !expandedItems.includes(item.href)) {
            setExpandedItems((prev) => [...prev, item.href]);
          }
        }
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Close mind map when clicking outside
  useEffect(() => {
    if (!mindMapOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      const mindMap = target.closest('[data-mindmap]');
      const mindMapButton = target.closest('button[data-mindmap-button]');

      // Don't close if clicking inside mind-map or on the button that opened it
      if (mindMap || mindMapButton) {
        return;
      }

      // Close if clicking outside
      setMindMapOpen(null);
    };

    // Use a small delay to avoid closing immediately when opening
    const timeout = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside, true);
    }, 100);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener('mousedown', handleClickOutside, true);
    };
  }, [mindMapOpen]);

  const toggleExpanded = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((item) => item !== href) : [...prev, href]
    );
  };

  const isActive = (href: string) => {
    if (href === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 z-30 flex h-[calc(100vh-4rem)] flex-col bg-surface text-text-primary border-r border-border-subtle shadow-sm transition-all duration-300 ease-in-out lg:fixed lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } ${sidebarCollapsed ? 'lg:w-20' : 'w-72'} ${mindMapOpen ? 'overflow-visible' : ''}`}
        style={{ overflowX: mindMapOpen ? 'visible' : 'hidden' }}
      >
        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-visible p-4 no-scrollbar">
          <div className="space-y-6">
            {navGroups.map((group, groupIndex) => (
              <div key={groupIndex}>
                {group.title && !sidebarCollapsed && (
                  <div className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    {group.title}
                  </div>
                )}
                {group.title && sidebarCollapsed && (
                  <div className="mb-2 h-px bg-border-subtle mx-2" />
                )}
                <ul className="space-y-1.5">
                  {group.items.map((item) => {
                    const hasChildren = item.children && item.children.length > 0;
                    const isExpanded = expandedItems.includes(item.href);
                    const active = isActive(item.href);

                    return (
                      <li key={item.href} className="relative" style={{ zIndex: mindMapOpen === item.href ? 50 : 'auto' }}>
                        {hasChildren ? (
                          <>
                            {sidebarCollapsed ? (
                              // Collapsed: Show mind-map style on click
                              <CollapsedNavItemWithMindMap
                                item={item}
                                active={active}
                                mindMapOpen={mindMapOpen === item.href}
                                onToggle={() => setMindMapOpen(mindMapOpen === item.href ? null : item.href)}
                                onChildClick={(childHref) => {
                                  onClose(); // Close mobile sidebar if open
                                  setMindMapOpen(null); // Close mind-map
                                  // Don't expand sidebar - keep it collapsed
                                  navigate(childHref);
                                }}
                                children={item.children!}
                                location={location}
                              />
                            ) : (
                              // Expanded: Normal behavior
                              <>
                                <Button
                                  variant="ghost"
                                  onClick={() => toggleExpanded(item.href)}
                                  className={`!w-full !flex items-center !justify-between !gap-3 !px-4 !py-2.5 !text-sm !font-medium !border-none !min-h-0 !h-auto !shadow-none !rounded-lg ${active
                                    ? '!bg-primary !text-white hover:!bg-primary'
                                    : '!text-text-secondary hover:!bg-surface-highlight hover:!text-text-primary'
                                    }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-lg shrink-0">{item.icon}</span>
                                    <span className="truncate">{item.name}</span>
                                  </div>
                                  {isExpanded ? (
                                    <FiChevronDown className="text-sm shrink-0" />
                                  ) : (
                                    <FiChevronRight className="text-sm shrink-0" />
                                  )}
                                </Button>
                                {isExpanded && (
                                  <ul className="mt-1.5 ml-4 space-y-1 border-l-2 border-slate-200 pl-4 animate-in slide-in-from-left-2 dark:border-slate-800">
                                    {item.children!.map((child) => {
                                      const childActive = location.pathname === child.href;
                                      return (
                                        <li key={child.href}>
                                          <Link
                                            to={child.href}
                                            onClick={onClose}
                                            className={`flex items-center gap-3 rounded-md px-4 py-2 text-sm transition-all duration-200 ${childActive
                                              ? 'bg-secondary text-primary border-l-2 border-primary pl-3.5 font-medium'
                                              : 'text-text-secondary hover:bg-surface-highlight hover:text-text-primary'
                                              }`}
                                          >
                                            <span className="text-base shrink-0">{child.icon}</span>
                                            <span className="truncate">{child.name}</span>
                                          </Link>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </>
                            )}
                          </>
                        ) : (
                          <Link
                            to={item.href}
                            onClick={onClose}
                            className={`group flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 relative ${active
                              ? 'bg-primary text-white shadow-sm'
                              : 'text-text-secondary hover:bg-surface-highlight hover:text-text-primary'
                              } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                            title={sidebarCollapsed ? item.name : undefined}
                          >
                            <span className="text-lg shrink-0">{item.icon}</span>
                            {!sidebarCollapsed && (
                              <>
                                <span className="truncate flex-1">{item.name}</span>
                                {item.badge && (
                                  <span className="ml-auto bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full shrink-0 font-medium">
                                    {item.badge}
                                  </span>
                                )}
                              </>
                            )}
                            {/* Active indicator for collapsed state */}
                            {sidebarCollapsed && active && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full border-2 border-white dark:border-slate-900"></span>
                            )}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
}

// Component for collapsed nav items with mind-map
function CollapsedNavItemWithMindMap({
  item,
  active,
  mindMapOpen,
  onToggle,
  onChildClick,
  children,
  location,
}: {
  item: NavItem;
  active: boolean;
  mindMapOpen: boolean;
  onToggle: () => void;
  onChildClick: (href: string) => void;
  children: NavItem[];
  location: ReturnType<typeof useLocation>;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (mindMapOpen && buttonRef.current) {
      const updatePosition = () => {
        if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          setPosition({
            top: rect.top,
            left: rect.right + 8, // 8px margin
          });
        }
      };

      updatePosition();
      // Update position on scroll/resize
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);

      return () => {
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [mindMapOpen]);

  const mindMapContent = mindMapOpen ? (
    <div
      className="fixed z-100 animate-[fadeIn_0.2s_ease-in-out] pointer-events-auto"
      data-mindmap
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        opacity: 1,
        pointerEvents: 'auto',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative">
        {/* Connection line from parent to mind-map */}
        <div className="absolute -left-2 top-6 w-2 h-px bg-gradient-to-r from-primary/60 to-transparent"></div>

        <div
          className="bg-surface rounded-xl shadow-2xl border border-border-subtle p-4 min-w-60 ring-1 ring-border-subtle"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Parent node header */}
          <Link
            to={item.href}
            onClick={(e) => {
              e.stopPropagation();
              onChildClick(item.href);
            }}
            className="flex items-center gap-3 mb-4 pb-3 border-b border-border-subtle hover:bg-surface-highlight rounded-lg p-2 -m-2 transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg ring-2 ring-primary/20">
              {item.icon}
            </div>
            <div className="flex-1">
              <span className="text-sm font-semibold text-text-primary block">{item.name}</span>
              <span className="text-xs text-text-secondary">{children.length} items • Click to navigate</span>
            </div>
          </Link>

          {/* Child nodes in mind-map style with connection lines */}
          <div className="space-y-1.5 relative">
            {children.map((child, index) => {
              const childActive = location.pathname === child.href;
              const isLast = index === children.length - 1;

              return (
                <div key={child.href} className="relative group/item">
                  {/* Vertical connection line */}
                  {!isLast && (
                    <div className="absolute left-3.5 top-8 w-px h-full bg-gradient-to-b from-primary/40 to-transparent"></div>
                  )}

                  {/* Horizontal connection line */}
                  <div className="absolute left-0 top-3.5 w-3.5 h-px bg-gradient-to-r from-primary/40 to-transparent"></div>

                  {/* Connection node */}
                  <div className="absolute left-3.5 top-3.5 w-1.5 h-1.5 rounded-full bg-primary/60 group-hover/item:bg-primary group-hover/item:scale-150 transition-transform"></div>

                  <Button
                    variant="ghost"
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Child clicked:', child.href);
                      onChildClick(child.href);
                    }}
                    className={`relative flex items-center gap-3 pl-6 pr-3 py-2.5 text-sm transition-all duration-200 group/link w-full text-left min-h-0 h-auto ${childActive
                      ? 'bg-secondary text-primary font-medium border border-primary/40 shadow-sm'
                      : 'text-text-secondary hover:bg-surface-highlight hover:text-text-primary hover:border-border-subtle border border-transparent'
                      }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all ${childActive
                      ? 'bg-primary text-white shadow-md ring-2 ring-primary/30'
                      : 'bg-surface-highlight text-text-secondary group-hover/link:bg-secondary group-hover/link:text-primary group-hover/link:scale-110'
                      }`}>
                      {child.icon}
                    </div>
                    <span className="flex-1 font-medium">{child.name}</span>
                    {childActive && (
                      <span className="w-2 h-2 bg-primary rounded-full animate-pulse ring-2 ring-primary/50"></span>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const handleParentClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // If mind-map is open, close it. Otherwise, open it.
    if (mindMapOpen) {
      onToggle(); // Close mind-map
    } else {
      onToggle(); // Open mind-map
    }
  };

  return (
    <>
      <button
        ref={buttonRef as unknown as React.RefObject<HTMLButtonElement>}
        type="button"
        data-mindmap-button
        onClick={handleParentClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
        onDoubleClick={(e) => {
          // Double-click navigates to parent
          e.preventDefault();
          e.stopPropagation();
          onChildClick(item.href);
        }}
        className={`flex items-center justify-center rounded-lg px-2 py-2.5 text-sm font-medium transition-all duration-200 w-full relative ${active || mindMapOpen
          ? 'bg-primary text-white shadow-sm'
          : 'text-text-secondary hover:bg-surface-highlight hover:text-text-primary'
          }`}
        title={mindMapOpen ? `${item.name} - Double click to navigate` : `${item.name} - Click to view options`}
      >
        <span className="text-lg shrink-0">{item.icon}</span>
        {/* Active indicator dot */}
        {active && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full border-2 border-white dark:border-slate-900"></span>
        )}
      </button>
      {typeof document !== 'undefined' && createPortal(mindMapContent, document.body)}
    </>
  );
}
