import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useStore } from '../store/useStore';
import './Login.css';

export default function Login() {
    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { setUser, addToast } = useStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email) { setError('Email is required'); return; }
        if (isSignup && !name) { setError('Name is required'); return; }

        setLoading(true);
        try {
            const res = await authAPI.register({
                name: isSignup ? name : email.split('@')[0],
                email,
            });

            const user = res.data.user;
            localStorage.setItem('userId', user._id);
            setUser(user);
            addToast({ type: 'success', message: `Welcome${isSignup ? '' : ' back'}, ${user.name}!` });
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = async () => {
        setLoading(true);
        try {
            const res = await authAPI.register({
                name: 'Demo User',
                email: 'demo@smartexpense.app',
            });

            const user = res.data.user;
            localStorage.setItem('userId', user._id);
            setUser(user);
            addToast({ type: 'success', message: 'Welcome to SmartExpense Demo!' });
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Demo login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg">
                <div className="landing-orb landing-orb-1" />
                <div className="landing-orb landing-orb-2" />
            </div>

            <div className="login-container animate-scale-in">
                <div className="login-header">
                    <span className="logo-icon" style={{ fontSize: '2.5rem' }}>💎</span>
                    <h1>SmartExpense</h1>
                    <p className="login-subtitle">
                        {isSignup ? 'Create your account' : 'Welcome back'}
                    </p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    {isSignup && (
                        <div className="input-group">
                            <label className="required">Name</label>
                            <input
                                type="text"
                                placeholder="Your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label className="required">Email</label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    {error && <div className="error-message" style={{ textAlign: 'center' }}>{error}</div>}

                    <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
                        {loading ? <span className="spinner" /> : isSignup ? 'Create Account' : 'Sign In'}
                    </button>
                </form>

                <div className="login-divider">
                    <span>or</span>
                </div>

                <button className="btn btn-accent" onClick={handleDemoLogin} disabled={loading} style={{ width: '100%' }}>
                    🚀 Try Demo Mode
                </button>

                <p className="login-toggle">
                    {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <button onClick={() => { setIsSignup(!isSignup); setError(''); }}>
                        {isSignup ? 'Sign In' : 'Sign Up'}
                    </button>
                </p>
            </div>
        </div>
    );
}
