import { useEffect, useState } from 'react';
import { categoryAPI, authAPI } from '../services/api';
import { useStore } from '../store/useStore';

export default function Settings() {
    const { user, setUser, categories, setCategories, addToast, isDemoMode, setDemoMode } = useStore();
    const [newCatName, setNewCatName] = useState('');
    const [newCatColor, setNewCatColor] = useState('#6366f1');
    const [newCatIcon, setNewCatIcon] = useState('📦');
    const [monthlyBudget, setMonthlyBudget] = useState(user?.preferences?.monthly_budget?.toString() || '');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (categories.length === 0) {
            categoryAPI.getAll().then(res => setCategories(res.data)).catch(() => { });
        }
    }, []);

    const handleAddCategory = async () => {
        if (!newCatName.trim()) { addToast({ type: 'error', message: 'Name required' }); return; }
        try {
            await categoryAPI.create({ name: newCatName.trim(), color: newCatColor, icon: newCatIcon });
            const res = await categoryAPI.getAll();
            setCategories(res.data);
            setNewCatName('');
            addToast({ type: 'success', message: 'Category added!' });
        } catch (err: any) { addToast({ type: 'error', message: err.response?.data?.error || 'Failed' }); }
    };

    const handleDeleteCategory = async (id: string) => {
        if (!confirm('Delete this category?')) return;
        try {
            await categoryAPI.delete(id);
            const res = await categoryAPI.getAll();
            setCategories(res.data);
            addToast({ type: 'success', message: 'Category deleted' });
        } catch (err: any) { addToast({ type: 'error', message: err.response?.data?.error || 'Failed' }); }
    };

    const handleSavePrefs = async () => {
        setSaving(true);
        try {
            const res = await authAPI.updatePreferences({
                currency: 'INR',
                monthly_budget: parseFloat(monthlyBudget) || 0,
            });
            setUser(res.data);
            addToast({ type: 'success', message: 'Preferences saved!' });
        } catch (err) { addToast({ type: 'error', message: 'Failed to save' }); }
        finally { setSaving(false); }
    };

    const handleExportCSV = () => {
        addToast({ type: 'success', message: 'Export feature coming soon!' });
    };

    return (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>⚙️ Settings</h1>

            {/* Profile */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>👤 Profile</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '3.5rem', height: '3.5rem', borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.25rem', fontWeight: 700, color: 'white',
                    }}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div style={{ fontWeight: 600 }}>{user?.name}</div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{user?.email}</div>
                    </div>
                </div>
            </div>

            {/* Preferences */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>💰 Budget Preferences</h3>
                <div className="input-group" style={{ marginBottom: '1rem' }}>
                    <label>Overall Monthly Budget (₹)</label>
                    <input type="number" value={monthlyBudget} onChange={e => setMonthlyBudget(e.target.value)} placeholder="e.g. 30000" />
                </div>
                <button className="btn btn-primary" onClick={handleSavePrefs} disabled={saving}>
                    {saving ? <span className="spinner" /> : 'Save Preferences'}
                </button>
            </div>

            {/* Categories */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>📂 Manage Categories</h3>

                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <input type="text" placeholder="Category name" value={newCatName} onChange={e => setNewCatName(e.target.value)} style={{ flex: 1, minWidth: '150px' }} />
                    <input type="text" placeholder="Icon" value={newCatIcon} onChange={e => setNewCatIcon(e.target.value)} style={{ width: '60px' }} />
                    <input type="color" value={newCatColor} onChange={e => setNewCatColor(e.target.value)} style={{ width: '50px', padding: '2px', height: '38px' }} />
                    <button className="btn btn-primary" onClick={handleAddCategory}>Add</button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    {categories.map(c => (
                        <div key={c._id} style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                            padding: '0.5rem 0.75rem', background: 'var(--color-bg-elevated)',
                            borderRadius: 'var(--radius-md)',
                        }}>
                            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                            <span style={{ fontSize: '1rem' }}>{c.icon}</span>
                            <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500 }}>{c.name}</span>
                            {c.is_system ? (
                                <span className="badge badge-primary" style={{ fontSize: '0.625rem' }}>System</span>
                            ) : (
                                <button className="btn-icon" onClick={() => handleDeleteCategory(c._id)} style={{ color: 'var(--color-danger)', fontSize: '0.75rem' }}>🗑️</button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Demo mode */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>🎮 Demo Mode</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                    Enable demo mode for presentation. Uses sample data and mock responses.
                </p>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={isDemoMode}
                        onChange={e => setDemoMode(e.target.checked)}
                        style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                    />
                    <span style={{ fontWeight: 500 }}>Demo Mode {isDemoMode ? 'ON' : 'OFF'}</span>
                </label>
            </div>

            {/* Export */}
            <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>📤 Data Export</h3>
                <button className="btn btn-secondary" onClick={handleExportCSV}>
                    Download Expenses as CSV
                </button>
            </div>
        </div>
    );
}
