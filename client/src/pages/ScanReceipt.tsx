import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { receiptAPI, expenseAPI, categoryAPI } from '../services/api';
import { useStore } from '../store/useStore';

export default function ScanReceipt() {
    const { categories, setCategories, addExpense, addToast } = useStore();
    const navigate = useNavigate();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState('');
    const [scanning, setScanning] = useState(false);
    const [extracted, setExtracted] = useState<any>(null);
    const [receiptId, setReceiptId] = useState('');
    const [showCategoryPopup, setShowCategoryPopup] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        amount: '',
        merchant: '',
        date: new Date().toISOString().split('T')[0],
        category: '',
        payment_mode: 'UPI',
        notes: '',
    });

    useEffect(() => {
        if (categories.length === 0) {
            categoryAPI.getAll().then(res => setCategories(res.data)).catch(() => { });
        }
    }, []);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const f = acceptedFiles[0];
        if (f) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
            setExtracted(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.jpg', '.jpeg', '.png'] },
        maxFiles: 1,
        maxSize: 10 * 1024 * 1024,
    });

    const handleScan = async () => {
        if (!file) return;
        setScanning(true);
        try {
            const res = await receiptAPI.upload(file);
            const data = res.data;
            setExtracted(data.extracted);
            setReceiptId(data.receipt._id);
            setForm({
                ...form,
                amount: data.extracted.amount?.toString() || '',
                merchant: data.extracted.merchant || '',
                date: data.extracted.date ? new Date(data.extracted.date).toISOString().split('T')[0] : form.date,
                category: data.predicted_category || form.category,
            });
            addToast({ type: 'success', message: 'Receipt scanned successfully!' });
        } catch (err) {
            addToast({ type: 'error', message: 'OCR failed. Please enter details manually.' });
        } finally { setScanning(false); }
    };

    const handleSave = async () => {
        if (!form.category) {
            setShowCategoryPopup(true);
            return;
        }
        if (!form.amount || parseFloat(form.amount) <= 0) {
            addToast({ type: 'error', message: 'Amount is required' });
            return;
        }
        setSaving(true);
        try {
            const res = await expenseAPI.create({
                amount: parseFloat(form.amount),
                category: form.category,
                merchant: form.merchant,
                payment_mode: form.payment_mode,
                date: form.date,
                notes: form.notes,
                source: 'ocr',
                receipt_id: receiptId,
            });
            addExpense(res.data);
            addToast({ type: 'success', message: 'Expense saved from receipt!' });
            navigate('/dashboard');
        } catch (err: any) {
            addToast({ type: 'error', message: err.response?.data?.error || 'Failed to save' });
        } finally { setSaving(false); }
    };

    return (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>📸 Scan Receipt</h1>

            {/* Upload area */}
            {!extracted && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <div
                        {...getRootProps()}
                        style={{
                            border: `2px dashed ${isDragActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            borderRadius: 'var(--radius-lg)',
                            padding: '3rem 2rem',
                            textAlign: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            background: isDragActive ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                        }}
                    >
                        <input {...getInputProps()} />
                        {preview ? (
                            <img src={preview} alt="Receipt preview" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px' }} />
                        ) : (
                            <>
                                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📤</span>
                                <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Drag & drop receipt image here</p>
                                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>or click to browse • JPG, PNG up to 10MB</p>
                            </>
                        )}
                    </div>

                    {file && !scanning && (
                        <button className="btn btn-primary" onClick={handleScan} style={{ width: '100%', marginTop: '1rem' }}>
                            🔍 Scan Receipt
                        </button>
                    )}

                    {scanning && (
                        <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                            <div className="spinner spinner-lg" style={{ margin: '0 auto 1rem' }} />
                            <p style={{ color: 'var(--color-text-secondary)' }}>Scanning receipt with OCR...</p>
                        </div>
                    )}
                </div>
            )}

            {/* Extracted data form */}
            {extracted && (
                <div className="card animate-fade-in">
                    <h3 style={{ marginBottom: '1rem' }}>✅ Extracted Data</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', marginBottom: '1.25rem' }}>
                        Review and edit the extracted fields before saving
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div className="input-group">
                            <label className="required">Amount (₹)</label>
                            <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} style={{ background: 'rgba(99, 102, 241, 0.05)', borderColor: 'rgba(99, 102, 241, 0.3)' }} />
                        </div>
                        <div className="input-group">
                            <label>Merchant</label>
                            <input type="text" value={form.merchant} onChange={e => setForm({ ...form, merchant: e.target.value })} style={{ background: 'rgba(99, 102, 241, 0.05)', borderColor: 'rgba(99, 102, 241, 0.3)' }} />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label>Date</label>
                                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} style={{ background: 'rgba(99, 102, 241, 0.05)', borderColor: 'rgba(99, 102, 241, 0.3)' }} />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label>Payment Mode</label>
                                <select value={form.payment_mode} onChange={e => setForm({ ...form, payment_mode: e.target.value })}>
                                    <option value="UPI">📱 UPI</option>
                                    <option value="Cash">💵 Cash</option>
                                    <option value="Card">💳 Card</option>
                                </select>
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="required">Category</label>
                            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                <option value="">Select category</option>
                                {categories.map(c => (
                                    <option key={c._id} value={c.name}>{c.icon} {c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group">
                            <label>Notes</label>
                            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Optional notes..." />
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                            <button className="btn btn-secondary" onClick={() => { setExtracted(null); setFile(null); setPreview(''); }}>Rescan</button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                {saving ? <span className="spinner" /> : '💾 Save Expense'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Category confirmation popup */}
            {showCategoryPopup && (
                <div className="modal-overlay" onClick={() => setShowCategoryPopup(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ marginBottom: '0.5rem' }}>⚠️ Category Required</h3>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                            Please select a category before saving. Expenses cannot be saved without a category.
                        </p>
                        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ marginBottom: '1rem' }}>
                            <option value="">Select category</option>
                            {categories.map(c => (
                                <option key={c._id} value={c.name}>{c.icon} {c.name}</option>
                            ))}
                        </select>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button className="btn btn-secondary" onClick={() => setShowCategoryPopup(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={() => { setShowCategoryPopup(false); if (form.category) handleSave(); }}>Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
