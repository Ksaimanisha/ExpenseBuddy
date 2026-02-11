import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { analyticsAPI, alertAPI } from '../services/api';
import { useStore } from '../store/useStore';
import './Dashboard.css';

const COLORS = ['#6366f1', '#14b8a6', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#22c55e', '#f97316', '#84cc16', '#64748b'];

export default function Dashboard() {
    const { user, setAlerts, alerts } = useStore();
    const navigate = useNavigate();
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [summaryRes, alertsRes] = await Promise.all([
                analyticsAPI.getSummary(),
                alertAPI.getAll(true),
            ]);
            setSummary(summaryRes.data);
            setAlerts(alertsRes.data);
        } catch (err) {
            console.error('Failed to load dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                <div className="spinner spinner-lg" />
            </div>
        );
    }

    const categoryData = summary?.categoryBreakdown?.map((c: any, i: number) => ({
        name: c.category,
        value: c.total,
        color: COLORS[i % COLORS.length],
    })) || [];

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Welcome back, {user?.name} 👋</h1>
                    <p className="text-secondary">Here's your expense overview</p>
                </div>
                <div className="dashboard-actions">
                    <button className="btn btn-primary" onClick={() => navigate('/add-expense')}>➕ Add Expense</button>
                    <button className="btn btn-accent" onClick={() => navigate('/scan-receipt')}>📸 Scan Receipt</button>
                </div>
            </div>

            {/* Alert banner */}
            {alerts.filter(a => !a.is_read).length > 0 && (
                <div className="alert-banner card" style={{ borderLeft: '3px solid var(--color-warning)' }}>
                    <span>⚠️</span>
                    <span>{alerts.filter(a => !a.is_read)[0].message}</span>
                    <button className="btn btn-secondary" style={{ marginLeft: 'auto', fontSize: '0.75rem' }} onClick={() => navigate('/budgets')}>
                        View Budgets
                    </button>
                </div>
            )}

            {/* Stats cards */}
            <div className="stats-grid stagger-children">
                <div className="stat-card card">
                    <span className="stat-icon">💰</span>
                    <div className="stat-info">
                        <span className="stat-label">Total Spent</span>
                        <span className="stat-value">₹{(summary?.totalSpent || 0).toLocaleString('en-IN')}</span>
                    </div>
                </div>
                <div className="stat-card card">
                    <span className="stat-icon">📝</span>
                    <div className="stat-info">
                        <span className="stat-label">Transactions</span>
                        <span className="stat-value">{summary?.totalCount || 0}</span>
                    </div>
                </div>
                <div className="stat-card card">
                    <span className="stat-icon">📂</span>
                    <div className="stat-info">
                        <span className="stat-label">Categories Used</span>
                        <span className="stat-value">{categoryData.length}</span>
                    </div>
                </div>
                <div className="stat-card card">
                    <span className="stat-icon">🤖</span>
                    <div className="stat-info">
                        <span className="stat-label">AI Assistant</span>
                        <span className="stat-value" style={{ fontSize: '0.9rem', cursor: 'pointer', color: 'var(--color-primary-light)' }} onClick={() => navigate('/chat')}>
                            Ask anything →
                        </span>
                    </div>
                </div>
            </div>

            {/* Charts + Recent */}
            <div className="dashboard-grid">
                {/* Pie Chart */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Category Breakdown</h3>
                    {categoryData.length > 0 ? (
                        <>
                            <div style={{ width: '100%', height: 220 }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" stroke="none">
                                            {categoryData.map((entry: any, i: number) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value: any) => `₹${Number(value).toLocaleString('en-IN')}`}
                                            contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '0.875rem' }}
                                            itemStyle={{ color: 'var(--color-text)' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="pie-legend">
                                {categoryData.map((c: any) => (
                                    <div key={c.name} className="pie-legend-item">
                                        <span className="pie-legend-dot" style={{ background: c.color }} />
                                        <span className="pie-legend-name">{c.name}</span>
                                        <span className="pie-legend-value">₹{c.value.toLocaleString('en-IN')}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">
                            <span style={{ fontSize: '2rem' }}>📊</span>
                            <p>No expense data yet</p>
                            <button className="btn btn-primary" onClick={() => navigate('/add-expense')}>Add your first expense</button>
                        </div>
                    )}
                </div>

                {/* Recent Expenses */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3>Recent Expenses</h3>
                        <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }} onClick={() => navigate('/expenses')}>View All</button>
                    </div>
                    {summary?.recentExpenses?.length > 0 ? (
                        <div className="recent-list">
                            {summary.recentExpenses.slice(0, 6).map((exp: any) => (
                                <div key={exp._id} className="recent-item">
                                    <div className="recent-left">
                                        <span className="recent-category-dot" />
                                        <div>
                                            <span className="recent-category">{exp.category}</span>
                                            <span className="recent-date">{new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                                        </div>
                                    </div>
                                    <span className="recent-amount">₹{exp.amount.toLocaleString('en-IN')}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <span style={{ fontSize: '2rem' }}>📝</span>
                            <p>No expenses yet</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
