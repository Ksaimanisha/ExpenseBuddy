import { useNavigate } from 'react-router-dom';
import './Landing.css';

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div className="landing">
            {/* Hero Section */}
            <div className="landing-bg">
                <div className="landing-orb landing-orb-1" />
                <div className="landing-orb landing-orb-2" />
                <div className="landing-orb landing-orb-3" />
            </div>

            <header className="landing-header">
                <div className="landing-logo">
                    <span className="logo-icon animate-float">💎</span>
                    <span className="logo-text">SmartExpense</span>
                </div>
                <button className="btn btn-secondary" onClick={() => navigate('/login')}>
                    Login
                </button>
            </header>

            <section className="hero">
                <div className="hero-content animate-fade-in">
                    <span className="hero-badge">AI-Powered Finance</span>
                    <h1 className="hero-title">
                        Track Expenses
                        <br />
                        <span className="hero-gradient">Intelligently</span>
                    </h1>
                    <p className="hero-subtitle">
                        Scan receipts with OCR, get AI-powered insights, and manage your budget — all in one beautiful app. Built for students, loved by everyone.
                    </p>
                    <div className="hero-actions">
                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
                            Get Started Free →
                        </button>
                        <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
                            View Demo
                        </button>
                    </div>
                    <div className="hero-stats">
                        <div className="hero-stat">
                            <span className="hero-stat-value">📸</span>
                            <span className="hero-stat-label">Receipt OCR Scanner</span>
                        </div>
                        <div className="hero-stat">
                            <span className="hero-stat-value">🤖</span>
                            <span className="hero-stat-label">AI Expense Assistant</span>
                        </div>
                        <div className="hero-stat">
                            <span className="hero-stat-value">📊</span>
                            <span className="hero-stat-label">Smart Analytics</span>
                        </div>
                    </div>
                </div>

                <div className="hero-visual animate-fade-in">
                    <div className="hero-card glass">
                        <div className="hero-card-header">
                            <span>Monthly Overview</span>
                            <span className="badge badge-success">↓ 12%</span>
                        </div>
                        <div className="hero-card-amount">₹24,500</div>
                        <div className="hero-card-bar-container">
                            <div className="hero-card-bar">
                                <div className="hero-card-bar-fill" style={{ width: '65%', background: 'linear-gradient(90deg, #6366f1, #14b8a6)' }} />
                            </div>
                            <span className="hero-card-bar-label">65% of budget used</span>
                        </div>
                        <div className="hero-categories stagger-children">
                            {[
                                { name: 'Food', amount: '₹8,200', color: '#ef4444', icon: '🍕' },
                                { name: 'Travel', amount: '₹5,400', color: '#f59e0b', icon: '✈️' },
                                { name: 'Shopping', amount: '₹6,100', color: '#8b5cf6', icon: '🛒' },
                                { name: 'Bills', amount: '₹4,800', color: '#6366f1', icon: '📄' },
                            ].map((cat) => (
                                <div key={cat.name} className="hero-cat-item">
                                    <span className="hero-cat-icon">{cat.icon}</span>
                                    <span className="hero-cat-name">{cat.name}</span>
                                    <span className="hero-cat-amount">{cat.amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features" id="features">
                <h2 className="features-title">Powerful Features</h2>
                <div className="features-grid stagger-children">
                    {[
                        {
                            icon: '📸',
                            title: 'Receipt Scanner (OCR)',
                            desc: 'Upload receipts and let AI extract amount, merchant, and date automatically.',
                        },
                        {
                            icon: '🤖',
                            title: 'AI Expense Assistant',
                            desc: 'Ask questions in plain English. "How much did I spend on food last week?"',
                        },
                        {
                            icon: '🧠',
                            title: 'Smart Categorization',
                            desc: 'ML-powered category prediction with confidence scores. Auto-learns from your habits.',
                        },
                        {
                            icon: '📊',
                            title: 'Visual Analytics',
                            desc: 'Beautiful charts showing spending patterns, trends, and behavioral insights.',
                        },
                        {
                            icon: '🎯',
                            title: 'Budget & Alerts',
                            desc: 'Set category-wise budgets. Get alerts at 80% and 100% usage automatically.',
                        },
                        {
                            icon: '🔒',
                            title: 'Privacy-First',
                            desc: 'Your data stays yours. No PII sent to AI. Rule-based calculations for accuracy.',
                        },
                    ].map((feat) => (
                        <div key={feat.title} className="feature-card card">
                            <span className="feature-icon">{feat.icon}</span>
                            <h3 className="feature-title">{feat.title}</h3>
                            <p className="feature-desc">{feat.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="landing-footer">
                <p>Built with ❤️ for SmartExpense • AI-Powered Expense Tracking</p>
            </footer>
        </div>
    );
}
