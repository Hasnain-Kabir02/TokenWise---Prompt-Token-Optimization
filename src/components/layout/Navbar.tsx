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
  HelpCircle,
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
  Gauge,
  Check
} from 'lucide-react';
import { ThemePreference } from '../../lib/theme.ts';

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

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onNavigateHowItWorks: () => void;
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  onChangeTheme: (pref: ThemePreference) => void;
  isAiAvailable?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onNavigateHowItWorks,
  themePreference,
  resolvedTheme,
  onChangeTheme,
  isAiAvailable = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: 'dashboard' as NavTab, label: 'Dashboard', icon: Gauge },
    { id: 'optimize' as NavTab, label: 'Optimize', icon: Sliders, highlight: true },
    { id: 'generate' as NavTab, label: 'Generate', icon: Sparkles },
    { id: 'compress' as NavTab, label: 'Compress', icon: Layers },
    { id: 'compare' as NavTab, label: 'Compare', icon: ArrowLeftRight },
    { id: 'calculator' as NavTab, label: 'Tokens', icon: Calculator },
    { id: 'costs' as NavTab, label: 'Costs', icon: DollarSign },
    { id: 'library' as NavTab, label: 'Library', icon: BookOpen },
    { id: 'analytics' as NavTab, label: 'Analytics', icon: BarChart3 },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings },
  ];

  const themeOptions: { id: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/85 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-7">
            <button
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm group-hover:bg-emerald-500 transition-colors">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50 flex items-center gap-1.5">
                  TokenWise
                </span>
                <span className="text-[11px] block text-slate-500 dark:text-zinc-400 font-medium leading-none">
                  Prompt & Token Optimizer
                </span>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden xl:flex items-center gap-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs'
                        : item.highlight
                        ? 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Side actions */}
          <div className="flex items-center gap-2">
            {/* Status indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 text-slate-600 dark:text-zinc-400">
              <span className={`w-2 h-2 rounded-full ${isAiAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
              <span>{isAiAvailable ? 'Gemini AI' : 'Rule Engine (Demo)'}</span>
            </div>

            {/* How It Works quick link */}
            <button
              onClick={onNavigateHowItWorks}
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>How It Works</span>
            </button>

            {/* Theme Switcher Dropdown (Light / Dark / System) */}
            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeMenuOpen(prev => !prev)}
                aria-label="Theme switcher"
                aria-expanded={themeMenuOpen}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-medium transition-colors"
              >
                {themePreference === 'system' ? (
                  <Monitor className="w-3.5 h-3.5 text-slate-600 dark:text-zinc-400" />
                ) : resolvedTheme === 'dark' ? (
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                )}
                <span className="hidden sm:inline capitalize">{themePreference}</span>
              </button>

              {themeMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-36 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg py-1 z-50"
                >
                  {themeOptions.map(opt => {
                    const Icon = opt.icon;
                    const active = themePreference === opt.id;
                    return (
                      <button
                        key={opt.id}
                        role="menuitem"
                        type="button"
                        onClick={() => {
                          onChangeTheme(opt.id);
                          setThemeMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100'
                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-zinc-100'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5" />
                          <span>{opt.label}</span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Optimize CTA button */}
            <button
              onClick={() => onSelectTab('optimize')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Optimize Prompt</span>
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
              aria-label="Open navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="xl:hidden py-3 border-t border-slate-200 dark:border-zinc-800 grid grid-cols-2 sm:grid-cols-3 gap-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => {
                onNavigateHowItWorks();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>How It Works</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
