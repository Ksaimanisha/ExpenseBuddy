import { useStore } from '../store/useStore';
import './ThemeToggle.css';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useStore();

    return (
        <button
            className={`theme-toggle-btn ${theme}`}
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            <div className="toggle-icon">
                {theme === 'dark' ? '🌙' : '☀️'}
            </div>
            <span className="toggle-text">
                {theme === 'dark' ? 'Dark' : 'Light'}
            </span>
        </button>
    );
}
