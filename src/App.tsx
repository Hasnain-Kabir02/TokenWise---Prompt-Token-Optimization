/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/layout/Navbar.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { ToastProvider } from './components/ui/Toast.tsx';
import { HomePage } from './components/pages/HomePage.tsx';
import { DashboardPage } from './components/pages/DashboardPage.tsx';
import { OptimizePage } from './components/pages/OptimizePage.tsx';
import { GeneratePage } from './components/pages/GeneratePage.tsx';
import { CompressPage } from './components/pages/CompressPage.tsx';
import { ComparePage } from './components/pages/ComparePage.tsx';
import { CalculatorPage } from './components/pages/CalculatorPage.tsx';
import { CostCalculatorPage } from './components/pages/CostCalculatorPage.tsx';
import { LibraryPage } from './components/pages/LibraryPage.tsx';
import { AnalyticsPage } from './components/pages/AnalyticsPage.tsx';
import { SettingsPage } from './components/pages/SettingsPage.tsx';
import { PricingPage } from './components/pages/PricingPage.tsx';
import { AIModel } from './types/index.ts';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isAiAvailable, setIsAiAvailable] = useState<boolean>(false);

  // Cross-page state transfers
  const [optimizerPrompt, setOptimizerPrompt] = useState<string>('');
  const [comparePrompt, setComparePrompt] = useState<string>('');
  const [compareModel, setCompareModel] = useState<AIModel>('claude');

  // Initialize theme and health check
  useEffect(() => {
    // Check dark mode
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(d => {
        if (d && d.aiProviderAvailable) {
          setIsAiAvailable(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const handleLoadPromptInOptimizer = (promptText: string) => {
    setOptimizerPrompt(promptText);
    setCurrentTab('optimize');
  };

  const handleNavigateToCompare = (promptText: string, model: AIModel) => {
    setComparePrompt(promptText);
    setCompareModel(model);
    setCurrentTab('compare');
  };

  const handleUsePromptFromLibrary = (promptText: string, model: AIModel) => {
    setOptimizerPrompt(promptText);
    setCurrentTab('optimize');
  };

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors selection:bg-emerald-500 selection:text-white">
        {/* Navigation Bar */}
        <Navbar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          isAiAvailable={isAiAvailable}
        />

        {/* Main Content Area */}
        <main className="flex-1">
          {currentTab === 'home' && (
            <HomePage
              onSelectTab={setCurrentTab}
              onLoadPromptInOptimizer={handleLoadPromptInOptimizer}
            />
          )}

          {currentTab === 'dashboard' && (
            <DashboardPage
              onSelectTab={setCurrentTab}
              onQuickOptimize={handleLoadPromptInOptimizer}
            />
          )}

          {currentTab === 'optimize' && (
            <OptimizePage
              initialPrompt={optimizerPrompt}
              onNavigateToCompare={handleNavigateToCompare}
            />
          )}

          {currentTab === 'generate' && (
            <GeneratePage
              onSendToOptimizer={(prompt) => {
                setOptimizerPrompt(prompt);
                setCurrentTab('optimize');
              }}
            />
          )}

          {currentTab === 'compress' && <CompressPage />}

          {currentTab === 'compare' && (
            <ComparePage
              initialPrompt={comparePrompt || optimizerPrompt}
              initialModel={compareModel}
            />
          )}

          {currentTab === 'calculator' && <CalculatorPage />}

          {currentTab === 'costs' && <CostCalculatorPage />}

          {currentTab === 'library' && (
            <LibraryPage onUsePrompt={handleUsePromptFromLibrary} />
          )}

          {currentTab === 'analytics' && <AnalyticsPage />}

          {currentTab === 'settings' && (
            <SettingsPage isDark={isDark} onToggleTheme={handleToggleTheme} />
          )}

          {currentTab === 'pricing' && <PricingPage />}
        </main>

        {/* Global Footer */}
        <Footer onSelectTab={setCurrentTab} />
      </div>
    </ToastProvider>
  );
}
