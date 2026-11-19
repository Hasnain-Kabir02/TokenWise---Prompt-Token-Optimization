import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  Sliders,
  Sparkles,
  Layers,
  ArrowLeftRight,
  Calculator,
  DollarSign,
  BookOpen,
  BarChart3,
  Settings,
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
  Gauge,
  Check,
  ChevronRight,
} from 'lucide-react';
import { ThemePreference } from '../../lib/theme.ts';
import { Button } from '../ui/primitives.tsx';

export type NavTab =
  | 'home'
  | 'dashboard'
  | 'optimize'
  | 'generate'
  | 'compress'
  | 'compare'
  | 'calculator'
  | 'costs'
  | 'library'
  | 'analytics'
  | 'settings';

export interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  group: 'workbench' | 'calculators' | 'workspace';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'optimize', label: 'Optimize', icon: Sliders, group: 'workbench' },
  { id: 'generate', label: 'Generate', icon: Sparkles, group: 'workbench' },
  { id: 'compress', label: 'Compress', icon: Layers, group: 'workbench' },
  { id: 'compare', label: 'Compare', icon: ArrowLeftRight, group: 'workbench' },
  { id: 'calculator', label: 'Token Counter', icon: Calculator, group: 'calculators' },
  { id: 'costs', label: 'AI Cost Estimator', icon: DollarSign, group: 'calculators' },
  { id: 'library', label: 'Prompt Library', icon: BookOpen, group: 'workspace' },
  { id: 'dashboard', label: 'Overview', icon: Gauge, group: 'workspace' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'workspace' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'workspace' },
];

const TAB_LABELS: Record<NavTab, string> = {
  home: 'Home',
  dashboard: 'Overview',
  optimize: 'Optimize',
  generate: 'Generate',
  compress: 'Compress',
  compare: 'Compare',
  calculator: 'Token Counter',
  costs: 'AI Cost Estimator',
  library: 'Prompt Library',
  analytics: 'Analytics',
  settings: 'Settings',
};

interface ThemeSwitcherProps {
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  onChangeTheme: (pref: ThemePreference) => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  themePreference,
  resolvedTheme,
  onChangeTheme,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const options: { id: ThemePreference; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-label="Theme"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
      >
        {themePreference === 'system' ? (
          <Monitor className="w-3.5 h-3.5" strokeWidth={1.75} />
        ) : resolvedTheme === 'dark' ? (
          <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
        ) : (
          <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
        )}
        <span className="hidden sm:inline capitalize">{themePreference}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="tw-enter absolute right-0 mt-1.5 w-36 p-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-lg z-50"
        >
          {options.map(opt => {
            const Icon = opt.icon;
            const active = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                role="menuitem"
                type="button"
                onClick={() => {
                  onChangeTheme(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onNavigateHowItWorks: () => void;
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  onChangeTheme: (pref: ThemePreference) => void;
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onNavigateHowItWorks,
  themePreference,
  resolvedTheme,
  onChangeTheme,
  mobileMenuOpen = false,
  onToggleMobileMenu,
}) => {
  const [homeMobileOpen, setHomeMobileOpen] = useState(false);
  const isHome = currentTab === 'home';

  if (!isHome) {
    return (
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation"
            className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
            >
              TokenWise
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
            <span className="font-medium text-[var(--text-primary)] truncate">
              {TAB_LABELS[currentTab]}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeSwitcher
            themePreference={themePreference}
            resolvedTheme={resolvedTheme}
            onChangeTheme={onChangeTheme}
          />
          {currentTab !== 'optimize' && (
            <Button size="sm" onClick={() => onSelectTab('optimize')}>
              Optimize prompt
            </Button>
          )}
        </div>
      </header>
    );
  }

  const homeLinks: { label: string; onClick: () => void }[] = [
    { label: 'Optimize', onClick: () => onSelectTab('optimize') },
    { label: 'Compare', onClick: () => onSelectTab('compare') },
    { label: 'Library', onClick: () => onSelectTab('library') },
    { label: 'Cost Estimator', onClick: () => onSelectTab('costs') },
    { label: 'How it works', onClick: onNavigateHowItWorks },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-6">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="inline-flex items-center gap-2 text-left cursor-pointer shrink-0"
            >
              <span className="w-7 h-7 rounded-lg bg-[var(--accent)] flex items-center justify-center text-white">
                <Zap className="w-4 h-4" strokeWidth={2} />
              </span>
              <span className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                TokenWise
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {homeLinks.map(link => (
                <button
                  key={link.label}
                  type="button"
                  onClick={link.onClick}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeSwitcher
              themePreference={themePreference}
              resolvedTheme={resolvedTheme}
              onChangeTheme={onChangeTheme}
            />
            <Button size="sm" onClick={() => onSelectTab('optimize')} className="hidden sm:inline-flex">
              Open optimizer
            </Button>
            <button
              type="button"
              onClick={() => setHomeMobileOpen(prev => !prev)}
              aria-label="Open menu"
              className="md:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              {homeMobileOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {homeMobileOpen && (
          <div className="md:hidden py-3 border-t border-[var(--border-default)] flex flex-col gap-1">
            {homeLinks.map(link => (
              <button
                key={link.label}
                type="button"
                onClick={() => {
                  link.onClick();
                  setHomeMobileOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-sm font-medium text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-2 mt-1 border-t border-[var(--border-default)]">
              <Button
                size="sm"
                className="w-full"
                onClick={() => {
                  onSelectTab('optimize');
                  setHomeMobileOpen(false);
                }}
              >
                Open optimizer
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const WorkspaceSidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
}) => {
  const groups: { id: NavItem['group']; label: string }[] = [
    { id: 'workbench', label: 'Workbench' },
    { id: 'calculators', label: 'Calculators' },
    { id: 'workspace', label: 'Workspace' },
  ];

  const navContent = (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] border-r border-[var(--border-default)] w-56">
      <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-default)] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectTab('home');
            onCloseMobile();
          }}
          className="inline-flex items-center gap-2 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-[var(--accent)] flex items-center justify-center text-white">
            <Zap className="w-4 h-4" strokeWidth={2} />
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            TokenWise
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Workspace navigation">
        {groups.map(group => {
          const items = NAV_ITEMS.filter(item => item.group === group.id);
          return (
            <div key={group.id}>
              <div className="px-2.5 mb-1.5 text-xs font-medium text-[var(--text-muted)]">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {items.map(item => {
                  const Icon = item.icon;
                  const active = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                        strokeWidth={1.75}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
