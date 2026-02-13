import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import ThemeToggle from './ThemeToggle';
import './Layout.css';

const NAV_ITEMS = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/expenses', label: 'Expenses', icon: '💰' },
    { path: '/add-expense', label: 'Add Expense', icon: '➕' },
    { path: '/scan-receipt', label: 'Scan Receipt', icon: '📸' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
    { path: '/budgets', label: 'Budgets', icon: '🎯' },
    { path: '/chat', label: 'AI Assistant', icon: '🤖' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
    const { user, logout, sidebarOpen, toggleSidebar, unreadAlertCount } = useStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="layout">
            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo" onClick={() => navigate('/dashboard')}>
                        <span className="logo-icon">💎</span>
                        {sidebarOpen && <span className="logo-text">SmartExpense</span>}
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {sidebarOpen && <span className="nav-label">{item.label}</span>}
                            {item.path === '/chat' && unreadAlertCount > 0 && (
                                <span className="nav-badge">{unreadAlertCount}</span>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    {sidebarOpen && user && (
                        <div className="user-info">
                            <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
                            <div className="user-details">
                                <span className="user-name">{user.name}</span>
                                <span className="user-email">{user.email}</span>
                            </div>
                        </div>
                    )}
                    <button className="btn-icon logout-btn" onClick={handleLogout} title="Logout">
                        🚪
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="main-wrapper">
                <header className="top-bar">
                    <button className="btn-icon" onClick={toggleSidebar}>
                        ☰
                    </button>
                    <div className="top-bar-right">
                        <ThemeToggle />
                        {unreadAlertCount > 0 && (
                            <span className="alert-badge" onClick={() => navigate('/budgets')}>
                                🔔 <span className="badge badge-danger">{unreadAlertCount}</span>
                            </span>
                        )}
                    </div>
                </header>
                <main className="main-content animate-fade-in">{children}</main>
            </div>

            {/* Mobile bottom nav */}
            <nav className="mobile-nav">
                {NAV_ITEMS.slice(0, 5).map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-active' : ''}`}
                    >
                        <span>{item.icon}</span>
                        <span className="mobile-nav-label">{item.label}</span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
