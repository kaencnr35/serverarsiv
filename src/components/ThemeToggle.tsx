'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface ThemeToggleProps {
  size?: 'default' | 'compact';
  className?: string;
}

export function ThemeToggle({ size = 'default', className = '' }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const isLight = theme === 'light';
  const isDark = theme === 'dark';

  const padClass = size === 'compact' ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';
  const iconClass = size === 'compact' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  return (
    <div
      role="group"
      aria-label="Tema modu seçici"
      className={`inline-flex shrink-0 items-center rounded-full border border-[#d8d1c2] bg-[#ece8df] p-0.5 shadow-inner dark:border-[#2f323b] dark:bg-[#141519] ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={isLight}
        aria-label="Açık Mod (Light Mode)"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-bold whitespace-nowrap transition-all duration-200 ${padClass} ${
          isLight
            ? 'bg-gradient-to-r from-[#c88a1e] via-[#e56b1f] to-[#dc2626] text-white shadow-[0_2px_12px_rgba(212,161,58,0.4)]'
            : 'text-[#5c5e68] hover:text-[#16181d] dark:text-[#9c9ea8] dark:hover:text-white'
        }`}
      >
        <Sun className={iconClass} />
        <span className={size === 'compact' ? 'hidden min-[410px]:inline' : undefined}>
          {size === 'compact' ? 'Açık' : 'Açık Mod'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={isDark}
        aria-label="Koyu Mod (Dark Mode)"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-bold whitespace-nowrap transition-all duration-200 ${padClass} ${
          isDark
            ? 'bg-gradient-to-r from-[#c88a1e] via-[#e56b1f] to-[#dc2626] text-white shadow-[0_2px_12px_rgba(229,107,31,0.4)]'
            : 'text-[#5c5e68] hover:text-[#16181d] dark:text-[#9c9ea8] dark:hover:text-white'
        }`}
      >
        <Moon className={iconClass} />
        <span className={size === 'compact' ? 'hidden min-[410px]:inline' : undefined}>
          {size === 'compact' ? 'Koyu' : 'Koyu Mod'}
        </span>
      </button>
    </div>
  );
}
