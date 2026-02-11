import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { analyticsAPI, expenseAPI } from '../services/api';
import ExportButton from '../components/ExportButton';

const COLORS = ['#6366f1', '#14b8a6', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#22c55e', '#f97316', '#84cc16', '#64748b'];

export default function Analytics() {
    const [daily, setDaily] = useState<any[]>([]);
    const [monthly, setMonthly] = useState<any[]>([]);
    const [insights, setInsights] = useState<any>(null);
    const [summary, setSummary] = useState<any>(null);
    const [allExpenses, setAllExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [dailyRes, monthlyRes, insightsRes, summaryRes, expensesRes] = await Promise.all([
                analyticsAPI.getDaily(30),
                analyticsAPI.getMonthly(6),
                analyticsAPI.getInsights(),
                analyticsAPI.getSummary(),
                expenseAPI.getAll({ limit: 1000 }) // Fetch up to 1000 for export
            ]);
            setDaily(dailyRes.data.map((d: any) => ({ ...d, name: d._id.slice(5), total: Math.round(d.total) })));
            setMonthly(monthlyRes.data.map((m: any) => ({ ...m, name: m._id, total: Math.round(m.total) })));
            setInsights(insightsRes.data);
            setSummary(summaryRes.data);

            // Format expenses for clean export
            const formatted = expensesRes.data.expenses.map((e: any) => ({
                date: new Date(e.date).toLocaleDateString(),
                merchant: e.merchant || 'N/A',
                category: e.category,
                amount: e.amount,
                payment_mode: e.payment_mode,
                notes: e.notes || ''
            }));
            setAllExpenses(formatted);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const tooltipStyle = { background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '0.8125rem' };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner spinner-lg" /></div>;

    const categoryData = summary?.categoryBreakdown?.map((c: any, i: number) => ({ name: c.category, value: c.total, color: COLORS[i % COLORS.length] })) || [];

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', margin: 0 }}>📈 Analytics & Reports</h1>
                <ExportButton
                    data={allExpenses}
                    filename={`ExpenseBuddy_Report_${new Date().toISOString().split('T')[0]}`}
                    title="ExpenseBuddy - Financial Report"
                />
            </div>

            {/* Top stats */}
            {insights && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }} className="stagger-children">
                    <div className="card" style={{ padding: '1.25rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>This Month</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.25rem' }}>₹{(insights.thisMonthTotal || 0).toLocaleString('en-IN')}</div>
                        <div style={{ fontSize: '0.8125rem', color: insights.monthlyChange > 0 ? 'var(--color-danger)' : 'var(--color-success)', marginTop: '0.25rem' }}>
                            {insights.monthlyChange > 0 ? '↑' : '↓'} {Math.abs(insights.monthlyChange || 0)}% vs last month
                        </div>
                    </div>
                    <div className="card" style={{ padding: '1.25rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Weekday Avg</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.25rem' }}>₹{insights.weekday?.count ? Math.round(insights.weekday.total / insights.weekday.count).toLocaleString('en-IN') : 0}</div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>{insights.weekday?.count || 0} transactions</div>
                    </div>
                    <div className="card" style={{ padding: '1.25rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Weekend Avg</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.25rem' }}>₹{insights.weekend?.count ? Math.round(insights.weekend.total / insights.weekend.count).toLocaleString('en-IN') : 0}</div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>{insights.weekend?.count || 0} transactions</div>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Bar chart - Daily spending */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Daily Spending (Last 30 Days)</h3>
                    {daily.length > 0 ? (
                        <div style={{ width: '100%', height: 260 }}>
                            <ResponsiveContainer>
                                <BarChart data={daily}>
                                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => `₹${Number(v).toLocaleString('en-IN')}`} />
                                    <Bar dataKey="total" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                                    <defs>
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#6366f1" />
                                            <stop offset="100%" stopColor="#14b8a6" />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>No data available</p>}
                </div>

                {/* Line chart - Monthly trends */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Monthly Trends</h3>
                    {monthly.length > 0 ? (
                        <div style={{ width: '100%', height: 260 }}>
                            <ResponsiveContainer>
                                <LineChart data={monthly}>
                                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => `₹${Number(v).toLocaleString('en-IN')}`} />
                                    <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>No data available</p>}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* Pie chart */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Category Breakdown</h3>
                    {categoryData.length > 0 ? (
                        <div style={{ width: '100%', height: 260 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" stroke="none">
                                        {categoryData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => `₹${Number(v).toLocaleString('en-IN')}`} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>No data</p>}
                </div>

                {/* Comparison */}
                {insights?.comparison && (
                    <div className="card">
                        <h3 style={{ marginBottom: '1rem' }}>Month vs Month Comparison</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {insights.comparison.map((c: any) => (
                                <div key={c.category} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500 }}>{c.category}</span>
                                    <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>₹{c.lastMonth.toLocaleString('en-IN')}</span>
                                    <span style={{ fontSize: '0.75rem' }}>→</span>
                                    <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>₹{c.thisMonth.toLocaleString('en-IN')}</span>
                                    <span className={`badge ${c.change > 0 ? 'badge-danger' : 'badge-success'}`}>
                                        {c.change > 0 ? '+' : ''}{c.change}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Behavioral Insights */}
            {insights && (
                <div className="card animate-slide-up" style={{ marginTop: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        🧠 AI Behavioral Insights
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                        {/* Late night alert */}
                        <div style={{ padding: '1rem', background: insights.lateNight?.count > 5 ? 'rgba(239, 68, 68, 0.05)' : 'var(--color-bg-elevated)', borderRadius: 'var(--radius-lg)', borderLeft: `4px solid ${insights.lateNight?.count > 5 ? 'var(--color-danger)' : 'var(--color-primary)'}` }}>
                            <div style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>
                                {insights.lateNight?.count > 5 ? '🦉 Night Owl Alert' : '🌙 Late Night Spending'}
                            </div>
                            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                                You've made <strong>{insights.lateNight?.count || 0}</strong> transactions between 10 PM and 5 AM this month, totaling <strong>₹{(insights.lateNight?.total || 0).toLocaleString('en-IN')}</strong>.
                                {insights.lateNight?.count > 5 && " Reducing late-night impulse purchases could save you significantly."}
                            </p>
                        </div>

                        {/* Recurring Merchants */}
                        <div style={{ padding: '1rem', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--color-accent)' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: '0.5rem' }}>🔁 Frequent Merchants</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {insights.recurring?.length > 0 ? insights.recurring.map((r: any) => (
                                    <div key={r.merchant} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                                        <span style={{ color: 'var(--color-text-secondary)' }}>{r.merchant}</span>
                                        <span style={{ fontWeight: 600 }}>{r.count} times (₹{r.total.toLocaleString('en-IN')})</span>
                                    </div>
                                )) : (
                                    <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>No recurring patterns detected yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
