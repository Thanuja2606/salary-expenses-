// ============================================
// src/pages/Insights.js
// ============================================
import React, { useState, useEffect, useCallback } from 'react';
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';
import { getInsights } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const MONTH_NAMES = ['January','February','March','April','May','June',
  'July','August','September','October','November','December'];
const fmt = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

const CATEGORY_COLORS = {
  Food: '#fb923c', Rent: '#60a5fa', Travel: '#a78bfa',
  Entertainment: '#fbbf24', Healthcare: '#34d399', Shopping: '#f472b6', Others: '#94a3b8'
};

export default function Insights() {
  const { user } = useAuth();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getInsights({ month: selectedMonth, year: selectedYear });
      setInsights(data.insights);
    } catch {
      toast.error('Failed to load insights');
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => { fetchInsights(); }, [fetchInsights]);

  const salary = insights?.salary || 0;
  const totalExp = insights?.totalExpenses || 0;
  const savings = insights?.savings || 0;
  const spendPct = parseFloat(insights?.spendingPercent || 0);
  const savePct = parseFloat(insights?.savingsPercent || 0);

  // Category bar data
  const catData = Object.entries(insights?.categoryTotals || {})
    .map(([name, value]) => ({ name, value, fill: CATEGORY_COLORS[name] || '#94a3b8' }))
    .sort((a, b) => b.value - a.value);

  // 50-30-20 comparison data
  const rule = insights?.rule503020;
  const ruleData = rule ? [
    {
      name: 'Needs', actual: rule.needs.actual, ideal: rule.needs.ideal,
      actualPct: parseFloat(rule.needs.percent), color: '#60a5fa'
    },
    {
      name: 'Wants', actual: rule.wants.actual, ideal: rule.wants.ideal,
      actualPct: parseFloat(rule.wants.percent), color: '#f97316'
    },
    {
      name: 'Savings', actual: Math.max(savings, 0), ideal: rule.savings.ideal,
      actualPct: Math.max(parseFloat(rule.savings.percent), 0), color: '#00d084'
    },
  ] : [];

  const BarTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border-light)',
          borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem'
        }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color || 'var(--text-primary)', fontWeight: 600 }}>
              {p.name}: {fmt(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Smart Insights 🔍</h2>
        <p>Salary-based financial analysis and recommendations</p>
      </div>

      <div className="page-content">

        {/* ---- Month Selector ---- */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <div>
            <label className="form-label">Month</label>
            <select className="form-select" value={selectedMonth}
              onChange={e => setSelectedMonth(Number(e.target.value))}>
              {MONTH_NAMES.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Year</label>
            <select className="form-select" value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}>
              {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex-center" style={{ padding: '80px 0' }}>
            <div style={{ textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
              <p style={{ color: 'var(--text-muted)' }}>Analyzing your finances...</p>
            </div>
          </div>
        ) : (
          <>
            {/* ---- Alerts ---- */}
            {insights?.alerts?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                {insights.alerts.map((alert, i) => (
                  <div key={i} className={`alert alert-${alert.type}`}>
                    <span className="alert-icon">{alert.icon}</span>
                    <p className="alert-msg">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* ---- Financial Summary ---- */}
            <div className="stats-grid" style={{ marginBottom: 24 }}>
              <div className="stat-card" style={{ '--accent-color': 'var(--accent-blue)', '--icon-bg': 'var(--accent-blue-dim)' }}>
                <div className="stat-icon">💼</div>
                <div className="stat-label">Monthly Income</div>
                <div className="stat-value">{fmt(salary)}</div>
              </div>
              <div className="stat-card" style={{ '--accent-color': 'var(--accent-orange)', '--icon-bg': 'var(--accent-orange-dim)' }}>
                <div className="stat-icon">💸</div>
                <div className="stat-label">Total Spent</div>
                <div className="stat-value">{fmt(totalExp)}</div>
                <div className={`stat-badge ${spendPct > 80 ? 'red' : spendPct > 50 ? 'orange' : 'green'}`}>
                  {spendPct}% of salary
                </div>
              </div>
              <div className="stat-card" style={{
                '--accent-color': savings >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
                '--icon-bg': savings >= 0 ? 'var(--accent-green-dim)' : 'var(--accent-red-dim)'
              }}>
                <div className="stat-icon">{savings >= 0 ? '💹' : '📉'}</div>
                <div className="stat-label">Net Savings</div>
                <div className="stat-value" style={{ color: savings >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                  {savings >= 0 ? fmt(savings) : `-${fmt(Math.abs(savings))}`}
                </div>
                <div className={`stat-badge ${savePct >= 20 ? 'green' : savePct >= 10 ? 'orange' : 'red'}`}>
                  {Math.max(savePct, 0)}% saved
                </div>
              </div>
            </div>

            {/* ---- 50-30-20 Rule ---- */}
            {salary > 0 && rule && (
              <div className="card" style={{ marginBottom: 24 }}>
                <p className="card-title">⚖️ 50-30-20 Budget Rule</p>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20 }}>
                  The 50-30-20 rule recommends allocating 50% to needs, 30% to wants, and 20% to savings.
                </p>

                {ruleData.map((item) => {
                  const pct = Math.min((item.actual / item.ideal) * 100, 150);
                  const overBudget = item.actual > item.ideal;
                  return (
                    <div key={item.name} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.name}</span>
                          <span style={{ marginLeft: 8, fontSize: '0.78rem', color: overBudget ? 'var(--accent-red)' : 'var(--text-muted)' }}>
                            {overBudget ? `⚠️ Over by ${fmt(item.actual - item.ideal)}` : `✅ ${fmt(item.ideal - item.actual)} under budget`}
                          </span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontWeight: 700, color: item.color, fontSize: '0.9rem' }}>{fmt(item.actual)}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}> / {fmt(item.ideal)}</span>
                        </div>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(pct, 100)}%`,
                            background: overBudget ? 'var(--accent-red)' : item.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Comparison Chart */}
                <div style={{ marginTop: 20 }}>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>Actual vs. Ideal</p>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={ruleData} margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                        tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                      <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                      <Bar dataKey="actual" name="Actual" radius={[4,4,0,0]}>
                        {ruleData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} fillOpacity={0.9} />
                        ))}
                      </Bar>
                      <Bar dataKey="ideal" name="Ideal" radius={[4,4,0,0]} fill="var(--border-light)" fillOpacity={0.5} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* ---- Category Breakdown ---- */}
            {catData.length > 0 && (
              <div className="card" style={{ marginBottom: 24 }}>
                <p className="card-title">📊 Category Breakdown</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {catData.map(cat => {
                    const pct = salary > 0 ? ((cat.value / salary) * 100).toFixed(1) : 0;
                    const barPct = totalExp > 0 ? (cat.value / totalExp) * 100 : 0;
                    return (
                      <div key={cat.name}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.875rem' }}>
                          <span style={{ color: cat.fill, fontWeight: 600 }}>{cat.name}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {fmt(cat.value)}
                            {salary > 0 && <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>({pct}% of salary)</span>}
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${barPct}%`, background: cat.fill }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ---- Recommendations ---- */}
            {insights?.recommendations?.length > 0 && (
              <div className="card" style={{ marginBottom: 24 }}>
                <p className="card-title">💡 Smart Recommendations</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {insights.recommendations.map((rec, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 12, padding: '12px 14px',
                      background: rec.priority === 'high' ? 'var(--accent-red-dim)'
                        : rec.priority === 'medium' ? 'var(--accent-orange-dim)'
                        : 'var(--bg-input)',
                      border: `1px solid ${rec.priority === 'high' ? 'rgba(239,68,68,0.2)'
                        : rec.priority === 'medium' ? 'rgba(249,115,22,0.2)' : 'var(--border)'}`,
                      borderRadius: 8,
                      fontSize: '0.875rem',
                      color: rec.priority === 'high' ? 'var(--accent-red)'
                        : rec.priority === 'medium' ? 'var(--accent-orange)'
                        : 'var(--text-secondary)'
                    }}>
                      <span style={{ flexShrink: 0, fontSize: '1.1rem' }}>{rec.icon}</span>
                      <span>{rec.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---- Prediction ---- */}
            {insights?.predictedNextMonth && (
              <div className="card">
                <p className="card-title">🔮 Next Month Prediction</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{
                    padding: '16px 24px', background: 'var(--accent-blue-dim)',
                    border: '1px solid rgba(59,130,246,0.2)', borderRadius: 12,
                    textAlign: 'center'
                  }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: 4 }}>Estimated Expenses</p>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-blue)' }}>
                      {fmt(insights.predictedNextMonth)}
                    </p>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                      Based on your spending trends over the past months, we predict you'll spend approximately
                      <strong style={{ color: 'var(--accent-blue)' }}> {fmt(insights.predictedNextMonth)}</strong> next month.
                    </p>
                    {salary > 0 && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 6 }}>
                        That's {((insights.predictedNextMonth / salary) * 100).toFixed(1)}% of your salary.
                        Projected savings: <strong style={{ color: 'var(--accent-green)' }}>
                          {fmt(salary - insights.predictedNextMonth)}
                        </strong>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* No salary set message */}
            {salary === 0 && (
              <div className="alert alert-info">
                <span className="alert-icon">💡</span>
                <div>
                  <p className="alert-title">Set your salary for better insights</p>
                  <p className="alert-msg">Go to your Profile page to add your monthly salary and unlock percentage-based analysis.</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
