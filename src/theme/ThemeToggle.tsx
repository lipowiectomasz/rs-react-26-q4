import { useTheme } from './ThemeContext.ts';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" onClick={toggleTheme}>
      Switch to {next} mode
    </button>
  );
}
