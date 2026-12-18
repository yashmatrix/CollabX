import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../app/providers/ThemeProvider';
export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  return <button className="icon-button" type="button" onClick={toggleTheme} aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme">
    {resolvedTheme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
  </button>;
}
