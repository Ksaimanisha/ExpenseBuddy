import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { expenseAPI, categoryAPI, receiptAPI, alertAPI } from '../services/api';
import { useStore } from '../store/useStore';

export default function AddExpense() {
    const { categories, setCategories, addExpense, addToast } = useStore();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        amount: '',
        category: '',
        merchant: '',
        payment_mode: 'UPI',
        date: new Date().toISOString().split('T')[0],
        notes: '',
    });
    const [prediction, setPrediction] = useState<{ category: string; confidence: number } | null>(null);
    const [errors, setErrors] = useState<any>({});

    useEffect(() => {
        if (categories.length === 0) {
            categoryAPI.getAll().then(res => setCategories(res.data)).catch(() => { });
        }
    }, []);

    // Predict category when merchant changes
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (form.merchant && form.merchant.length > 2) {
                try {
                    const res = await receiptAPI.predictCategory({ merchant: form.merchant, description: form.notes });
                    if (res.data && res.data.category) {
                        setPrediction({ category: res.data.category, confidence: res.data.confidence });
                        // Auto-select if confidence is decent (Naive Bayes probabilities are distributed)
                        if (res.data.confidence > 20 && !form.category) {
                            setForm(prev => ({ ...prev, category: res.data.category }));
                        }
                    }
                } catch (err) {
                    console.error('Prediction failed', err);
                }
            } else {
                setPrediction(null);
            }
        }, 800); // Debounce to avoid too many API calls
        return () => clearTimeout(timer);
    }, [form.merchant, form.notes]);

    const validate = () => {
        const errs: any = {};
        if (!form.amount || parseFloat(form.amount) <= 0) errs.amount = 'Amount must be > 0';
        if (!form.category) errs.category = 'Category is required';
        if (!form.date) errs.date = 'Date is required';
        if (new Date(form.date) > new Date()) errs.date = 'Cannot be future date';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            const res = await expenseAPI.create({
                ...form,
                amount: parseFloat(form.amount),
            });
            addExpense(res.data);
            addToast({ type: 'success', message: 'Expense added successfully!' });

            // Check for new budget alerts
            try {
                const alertRes = await alertAPI.getAll(true); // Get unread only
                if (alertRes.data && alertRes.data.length > 0) {
                    const latestAlert = alertRes.data[0];
                    // Only show if it's very recent (within 5 seconds)
                    const alertDate = new Date(latestAlert.created_at);
                    if (Date.now() - alertDate.getTime() < 5000) {
                        addToast({
                            type: latestAlert.type === 'BUDGET_EXCEEDED' ? 'error' : 'warning',
                            message: latestAlert.message
                        });
                    }
                }
            } catch (alertErr) {
                console.warn('Failed to fetch budget alerts', alertErr);
            }

            navigate('/dashboard');
        } catch (err: any) {
            addToast({ type: 'error', message: err.response?.data?.error || 'Failed to add expense' });
        } finally { setLoading(false); }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>➕ Add Expense</h1>

            <form className="card" onSubmit={handleSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="input-group">
                        <label className="required">Amount (₹)</label>
                        <input
                            type="number"
                            placeholder="0.00"
                            value={form.amount}
                            onChange={e => setForm({ ...form, amount: e.target.value })}
                            autoFocus
                            step="0.01"
                            min="0"
                            className={errors.amount ? 'input-error' : ''}
                        />
                        {errors.amount && <span className="error-message">{errors.amount}</span>}
                    </div>

                    <div className="input-group">
                        <label className="required" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            Category
                            {prediction && (
                                <span className={`prediction-badge ${prediction.confidence > 70 ? 'high' : 'medium'}`} title="ML Predicted Category">
                                    ✨ ML Predicted ({prediction.confidence}%)
                                </span>
                            )}
                        </label>
                        <select
                            value={form.category}
                            onChange={e => {
                                setForm({ ...form, category: e.target.value });
                                // Clear prediction visual if user manually changes
                                if (prediction && e.target.value !== prediction.category) {
                                    setPrediction(null);
                                }
                            }}
                            className={errors.category ? 'input-error' : ''}
                        >
                            <option value="">Select category</option>
                            {categories.map(c => (
                                <option key={c._id} value={c.name}>{c.icon} {c.name}</option>
                            ))}
                        </select>
                        {errors.category && <span className="error-message">{errors.category}</span>}
                    </div>

                    <div className="input-group">
                        <label>Merchant / Store</label>
                        <input
                            type="text"
                            placeholder="e.g. Zomato, Amazon"
                            value={form.merchant}
                            onChange={e => setForm({ ...form, merchant: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="required">Date</label>
                            <input
                                type="date"
                                value={form.date}
                                onChange={e => setForm({ ...form, date: e.target.value })}
                                className={errors.date ? 'input-error' : ''}
                            />
                            {errors.date && <span className="error-message">{errors.date}</span>}
                        </div>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label>Payment Mode</label>
                            <select value={form.payment_mode} onChange={e => setForm({ ...form, payment_mode: e.target.value })}>
                                <option value="UPI">📱 UPI</option>
                                <option value="Cash">💵 Cash</option>
                                <option value="Card">💳 Card</option>
                                <option value="Other">💰 Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Notes (optional)</label>
                        <textarea
                            placeholder="Add a note..."
                            value={form.notes}
                            onChange={e => setForm({ ...form, notes: e.target.value })}
                            rows={2}
                            style={{ resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" type="button" onClick={() => navigate(-1)}>Cancel</button>
                        <button className="btn btn-primary" type="submit" disabled={loading}>
                            {loading ? <span className="spinner" /> : 'Save Expense'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
