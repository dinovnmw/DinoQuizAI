
import React from 'react';
import { Theme, Language } from '../../types';
import { BrainCircuitIcon, MoonIcon, SunIcon, LanguageIcon } from './Icons';

interface HeaderProps {
  theme: Theme;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: any) => string;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, language, setLanguage, t }) => {
  return (
    <header className="bg-surface/80 dark:bg-dark-surface/80 backdrop-blur-lg sticky top-0 z-10 border-b border-border dark:border-dark-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <BrainCircuitIcon className="h-8 w-8 text-primary dark:text-dark-primary" />
            <h1 className="text-2xl font-display font-bold text-text-primary dark:text-dark-text-primary tracking-tight">
              {t('appName')}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <div className="relative">
                <select 
                    onChange={(e) => setLanguage(e.target.value as Language)} 
                    value={language}
                    className="appearance-none cursor-pointer bg-transparent text-text-secondary dark:text-dark-text-secondary font-medium py-2 pl-3 pr-8 rounded-md hover:bg-slate-100 dark:hover:bg-dark-surface"
                >
                    <option value="en">English</option>
                    <option value="vi">Tiếng Việt</option>
                </select>
                <LanguageIcon className="h-5 w-5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary dark:text-dark-text-secondary"/>
            </div>

            <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-slate-100 dark:hover:bg-dark-surface transition-colors"
                aria-label="Toggle theme"
            >
                {theme === 'light' ? (
                <MoonIcon className="h-6 w-6" />
                ) : (
                <SunIcon className="h-6 w-6 text-dark-secondary" />
                )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
