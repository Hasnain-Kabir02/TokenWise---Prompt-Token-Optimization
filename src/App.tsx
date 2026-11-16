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
import { AIModel } from './types/index.ts';
import { useTheme } from './lib/theme.ts';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const { themePreference, resolvedTheme, isDark, setThemePreference } = useTheme();
  const [isAiAvailable, setIsAiAvailable] = useState<boolean>(false);

  // Cross-page state transfers
  const [optimizerPrompt, setOptimizerPrompt] = useState<string>('');
  const [comparePrompt, setComparePrompt] = useState<string>('');
  const [compareModel, setCompareModel] = useState<AIModel>('claude');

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

  const handleLoadPromptInOptimizer = (promptText: string) => {
    setOptimizerPrompt(promptText);
    setCurrentTab('optimize');
  };

  const handleNavigateToCompare = (promptText: string, model: AIModel) => {
    setComparePrompt(promptText);
    setCompareModel(model);
    setCurrentTab('compare');
  };

  const handleUsePromptFromLibrary = (promptText: string, _model: AIModel) => {
    setOptimizerPrompt(promptText);
    setCurrentTab('optimize');
  };

  const handleNavigateHowItWorks = () => {
    setCurrentTab('home');
    setTimeout(() => {
      const el = document.getElementById('how-it-works');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-zinc-950 text-[#0F172A] dark:text-zinc-100 transition-colors selection:bg-emerald-600 selection:text-white">
        {/* Navigation Bar */}
        <Navbar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onNavigateHowItWorks={handleNavigateHowItWorks}
          themePreference={themePreference}
          resolvedTheme={resolvedTheme}
          onChangeTheme={setThemePreference}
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
              isDark={isDark}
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

          {currentTab === 'analytics' && <AnalyticsPage isDark={isDark} />}

          {currentTab === 'settings' && (
            <SettingsPage
              themePreference={themePreference}
              onChangeTheme={setThemePreference}
            />
          )}
        </main>

        {/* Global Footer */}
        <Footer onSelectTab={setCurrentTab} />
      </div>
    </ToastProvider>
  );
}
