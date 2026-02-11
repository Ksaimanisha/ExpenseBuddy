import { useEffect, useState } from 'react';
import { budgetAPI, categoryAPI, alertAPI } from '../services/api';
import { useStore } from '../store/useStore';

export default function Budgets() {
    const { categories, setCategories, budgets, setBudgets, alerts, setAlerts, addToast } = useStore();
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formCategory, setFormCategory] = useState('');
    const [formLimit, setFormLimit] = useState('');
    const [saving, setSaving] = useState(false);
    const [suggestions, setSuggestions] = useState<any[]>([]);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [budgetsRes, categoriesRes, alertsRes] = await Promise.all([
                budgetAPI.getAll(),
                categoryAPI.getAll(),
                alertAPI.getAll(),
            ]);
            setBudgets(budgetsRes.data);
            setCategories(categoriesRes.data);
            setAlerts(alertsRes.data);
            try { const sugRes = await budgetAPI.getSuggestions(); setSuggestions(sugRes.data); } catch { }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleAdd = async () => {
        if (!formCategory || !formLimit) { addToast({ type: 'error', message: 'Fill all fields' }); return; }
        setSaving(true);
        try {
            await budgetAPI.create({ category: formCategory, monthly_limit: parseFloat(formLimit) });
            addToast({ type: 'success', message: 'Budget set!' });
            setShowForm(false); setFormCategory(''); setFormLimit('');
            loadData();
        } catch (err) { addToast({ type: 'error', message: 'Failed to set budget' }); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Remove this budget?')) return;
        try { await budgetAPI.delete(id); loadData(); addToast({ type: 'success', message: 'Budget removed' }); }
        catch { addToast({ type: 'error', message: 'Failed' }); }
    };

    const handleMarkRead = async (id: string) => {
        try { await alertAPI.markRead(id); loadData(); } catch { }
    };

    const getBarColor = (pct: number) => pct >= 100 ? 'var(--color-danger)' : pct >= 80 ? 'var(--color-warning)' : 'var(--color-success)';

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner spinner-lg" /></div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem' }}>🎯 Budgets & Alerts</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '➕ Set Budget'}
                </button>
            </div>

            {/* Add budget form */}
            {showForm && (
                <div className="card animate-scale-in" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Set Monthly Budget</h3>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="input-group" style={{ flex: 1, minWidth: '180px' }}>
                            <label className="required">Category</label>
                            <select value={formCategory} onChange={e => setFormCategory(e.target.value)}>
                                <option value="">Select category</option>
                                {categories.map(c => <option key={c._id} value={c.name}>{c.icon} {c.name}</option>)}
                            </select>
                        </div>
                        <div className="input-group" style={{ flex: 1, minWidth: '180px' }}>
                            <label className="required">Monthly Limit (₹)</label>
                            <input type="number" placeholder="5000" value={formLimit} onChange={e => setFormLimit(e.target.value)} min="1" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>
                                {saving ? <span className="spinner" /> : 'Save'}
                            </button>
                        </div>
                    </div>
                    {suggestions.length > 0 && (
                        <div style={{ marginTop: '1rem' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>💡 Suggestions based on past spending:</p>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {suggestions.map(s => (
                                    <button key={s.category} className="badge badge-primary" style={{ cursor: 'pointer', border: 'none' }}
                                        onClick={() => { setFormCategory(s.category); setFormLimit(s.suggested_budget.toString()); }}>
                                        {s.category}: ₹{s.suggested_budget}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Budget cards */}
            {budgets.length > 0 ? (
                <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                    {budgets.map((b: any) => (
                        <div key={b._id} className="card" style={{ padding: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                <div>
                                    <span style={{ fontWeight: 600, fontSize: '1rem' }}>{b.category}</span>
                                    <span style={{ marginLeft: '0.75rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                                        ₹{(b.used_amount || 0).toLocaleString('en-IN')} / ₹{b.monthly_limit.toLocaleString('en-IN')}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span className={`badge ${b.percent >= 100 ? 'badge-danger' : b.percent >= 80 ? 'badge-warning' : 'badge-success'}`}>
                                        {b.percent || 0}%
                                    </span>
                                    <button className="btn-icon" onClick={() => handleDelete(b._id)} style={{ color: 'var(--color-text-muted)' }}>🗑️</button>
                                </div>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-bar-fill" style={{ width: `${Math.min(b.percent || 0, 100)}%`, background: getBarColor(b.percent || 0) }} />
                            </div>
                            {b.percent >= 80 && b.percent < 100 && (
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-warning)', marginTop: '0.5rem' }}>⚠️ Approaching budget limit</p>
                            )}
                            {b.percent >= 100 && (
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-danger)', marginTop: '0.5rem' }}>🔴 Budget exceeded!</p>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card empty-state" style={{ padding: '3rem', marginBottom: '2rem' }}>
                    <span style={{ fontSize: '3rem' }}>🎯</span>
                    <h3>No budgets set</h3>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Set category-wise budgets to track your spending limits</p>
                    <button className="btn btn-primary" onClick={() => setShowForm(true)}>Set Your First Budget</button>
                </div>
            )}

            {/* Alerts section */}
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>🔔 Alerts</h2>
            {alerts.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {alerts.map((alert: any) => (
                        <div key={alert._id} className="card" style={{
                            padding: '0.875rem 1.25rem',
                            borderLeft: `3px solid ${alert.type === 'BUDGET_EXCEEDED' ? 'var(--color-danger)' : 'var(--color-warning)'}`,
                            opacity: alert.is_read ? 0.6 : 1,
                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                        }}>
                            <span>{alert.type === 'BUDGET_EXCEEDED' ? '🔴' : '🟡'}</span>
                            <span style={{ flex: 1, fontSize: '0.875rem' }}>{alert.message}</span>
                            <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)' }}>
                                {new Date(alert.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </span>
                            {!alert.is_read && (
                                <button className="btn-icon" onClick={() => handleMarkRead(alert._id)} style={{ fontSize: '0.75rem', color: 'var(--color-primary-light)' }}>✓</button>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                    <p>No alerts — you're on track! 🎉</p>
                </div>
            )}
        </div>
    );
}
