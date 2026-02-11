import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { expenseAPI } from '../services/api';
import { useStore } from '../store/useStore';

export default function Expenses() {
    const { expenses, setExpenses, removeExpense, addToast } = useStore();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ category: '', startDate: '', endDate: '' });

    useEffect(() => { loadExpenses(); }, []);

    const loadExpenses = async () => {
        try {
            const params: any = {};
            if (filter.category) params.category = filter.category;
            if (filter.startDate) params.startDate = filter.startDate;
            if (filter.endDate) params.endDate = filter.endDate;
            const res = await expenseAPI.getAll(params);
            setExpenses(res.data.expenses);
        } catch (err) {
            console.error(err);
        } finally { setLoading(false); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this expense?')) return;
        try {
            await expenseAPI.delete(id);
            removeExpense(id);
            addToast({ type: 'success', message: 'Expense deleted' });
        } catch (err) { addToast({ type: 'error', message: 'Failed to delete' }); }
    };

    const paymentModeIcon = (mode: string) => {
        switch (mode) {
            case 'UPI': return '📱';
            case 'Card': return '💳';
            case 'Cash': return '💵';
            default: return '💰';
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 style={{ fontSize: '1.5rem' }}>Expenses</h1>
                <button className="btn btn-primary" onClick={() => navigate('/add-expense')}>➕ Add Expense</button>
            </div>

            {/* Filters */}
            <div className="card" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', padding: '1rem' }}>
                <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                    <label>Start Date</label>
                    <input type="date" value={filter.startDate} onChange={e => setFilter({ ...filter, startDate: e.target.value })} />
                </div>
                <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                    <label>End Date</label>
                    <input type="date" value={filter.endDate} onChange={e => setFilter({ ...filter, endDate: e.target.value })} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <button className="btn btn-primary" onClick={() => { setLoading(true); loadExpenses(); }}>Filter</button>
                    <button className="btn btn-secondary" onClick={() => { setFilter({ category: '', startDate: '', endDate: '' }); setLoading(true); loadExpenses(); }}>Clear</button>
                </div>
            </div>

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                    <div className="spinner spinner-lg" />
                </div>
            ) : expenses.length === 0 ? (
                <div className="card empty-state" style={{ padding: '3rem' }}>
                    <span style={{ fontSize: '3rem' }}>📭</span>
                    <h3>No expenses yet</h3>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Start tracking your expenses to see them here</p>
                    <button className="btn btn-primary" onClick={() => navigate('/add-expense')}>Add your first expense</button>
                </div>
            ) : (
                <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                    {expenses.map(exp => (
                        <div key={exp._id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ fontSize: '1.5rem', width: '2.5rem', textAlign: 'center' }}>
                                {paymentModeIcon(exp.payment_mode)}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ fontWeight: 600 }}>{exp.category}</span>
                                    {exp.merchant && <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem' }}>• {exp.merchant}</span>}
                                    {exp.source === 'ocr' && <span className="badge badge-primary" style={{ fontSize: '0.625rem' }}>OCR</span>}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                    {new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    {exp.notes && ` • ${exp.notes}`}
                                </div>
                            </div>
                            <span style={{ fontWeight: 700, fontSize: '1.125rem', whiteSpace: 'nowrap' }}>₹{exp.amount.toLocaleString('en-IN')}</span>
                            <button className="btn-icon" onClick={() => handleDelete(exp._id)} title="Delete" style={{ color: 'var(--color-danger)' }}>🗑️</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
