
import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  selectedLanguage: Language;
  onLanguageChange: (language: Language) => void;
  disabled?: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onLanguageChange, disabled }) => {
  const languages = [
    { value: Language.RU, label: '🇷🇺 Русский' },
    { value: Language.EN, label: '🇬🇧 English' },
  ];

  return (
    <div className="flex items-center space-x-2 bg-slate-800 rounded-lg p-1">
      {languages.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onLanguageChange(value)}
          disabled={disabled}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors w-full
            ${selectedLanguage === value
              ? 'bg-purple-600 text-white shadow'
              : 'text-slate-300 hover:bg-slate-700'
            }
            ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;
