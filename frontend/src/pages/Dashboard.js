// ============================================
// src/pages/Dashboard.js
// ============================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { getExpenseSummary, getInsights } from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
  Food: '#fb923c',
  Rent: '#60a5fa',
  Travel: '#a78bfa',
  Entertainment: '#fbbf24',
  Healthcare: '#34d399',
  Shopping: '#f472b6',
  Others: '#94a3b8'
};

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// Format currency in Indian format
const fmt = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

// Custom Pie tooltip
const PieTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-light)',
        borderRadius: 8, padding: '10px 14px', fontSize: '0.85rem'
      }}>
        <p style={{ color: payload[0].payload.fill, fontWeight: 700 }}>{payload[0].name}</p>
        <p style={{ color: 'var(--text-primary)' }}>{fmt(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

// Custom Bar tooltip
const BarTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-light)',
        borderRadius: 8, padding: '10px 14px', fontSize: '0.85rem'
      }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
        <p style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{fmt(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  // Current month/year
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, insRes] = await Promise.all([
        getExpenseSummary({ month, year }),
        getInsights({ month, year })
      ]);
      setSummary(sumRes.data.summary);
      setInsights(insRes.data.insights);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const salary = user?.salary || 0;
  const totalExpenses = insights?.totalExpenses || 0;
  const savings = salary - totalExpenses;
  const spendPct = salary > 0 ? Math.min((totalExpenses / salary) * 100, 100) : 0;
  const savePct = salary > 0 ? Math.max((savings / salary) * 100, 0) : 0;

  // Pie data
  const pieData = summary?.categoryBreakdown?.map(c => ({
    name: c._id,
    value: c.total,
    fill: CATEGORY_COLORS[c._id] || '#94a3b8'
  })) || [];

  // Bar data (monthly trend)
  const barData = summary?.monthlyTrend?.map(d => ({
    name: MONTH_NAMES[d._id.month - 1],
    Expenses: d.total
  })) || [];

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <h2>Dashboard</h2>
          <p>Loading your financial overview...</p>
        </div>
        <div className="page-content">
          <div className="stats-grid">
            {[1,2,3,4].map(i => (
              <div key={i} className="stat-card">
                <div className="skeleton" style={{ height: 40, width: 40, borderRadius: 10 }}></div>
                <div className="skeleton" style={{ height: 14, width: '60%', marginTop: 8 }}></div>
                <div className="skeleton" style={{ height: 28, width: '80%' }}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Good {now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋</h2>
        <p>{MONTH_NAMES[now.getMonth()]} {year} — Financial Overview</p>
      </div>

      <div className="page-content">

        {/* ---- Alerts from insights ---- */}
        {insights?.alerts?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            {insights.alerts.map((alert, i) => (
              <div key={i} className={`alert alert-${alert.type}`}>
                <span className="alert-icon">{alert.icon}</span>
                <div className="alert-content">
                  <p className="alert-msg">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---- Stat Cards ---- */}
        <div className="stats-grid">
          <div className="stat-card" style={{ '--accent-color': 'var(--accent-blue)', '--icon-bg': 'var(--accent-blue-dim)' }}>
            <div className="stat-icon">💼</div>
            <div className="stat-label">Monthly Salary</div>
            <div className="stat-value">{fmt(salary)}</div>
            <div className="stat-sub">Your monthly income</div>
          </div>

          <div className="stat-card" style={{ '--accent-color': 'var(--accent-orange)', '--icon-bg': 'var(--accent-orange-dim)' }}>
            <div className="stat-icon">💸</div>
            <div className="stat-label">Total Expenses</div>
            <div className="stat-value">{fmt(totalExpenses)}</div>
            <div className="progress-bar-wrap" style={{ marginTop: 6 }}>
              <div className="progress-bar-label">
                <span>Spending</span>
                <span>{spendPct.toFixed(1)}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${spendPct}%`,
                    background: spendPct > 80 ? 'var(--accent-red)' : spendPct > 50 ? 'var(--accent-orange)' : 'var(--accent-green)'
                  }}
                />
              </div>
            </div>
          </div>

          <div className="stat-card" style={{
            '--accent-color': savings >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
            '--icon-bg': savings >= 0 ? 'var(--accent-green-dim)' : 'var(--accent-red-dim)'
          }}>
            <div className="stat-icon">{savings >= 0 ? '🐷' : '📉'}</div>
            <div className="stat-label">Savings</div>
            <div className="stat-value" style={{ color: savings >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
              {savings >= 0 ? fmt(savings) : `-${fmt(Math.abs(savings))}`}
            </div>
            <div className={`stat-badge ${savings >= 0 ? 'green' : 'red'}`}>
              {savePct.toFixed(1)}% of salary
            </div>
          </div>

          <div className="stat-card" style={{ '--accent-color': 'var(--accent-purple)', '--icon-bg': 'rgba(139,92,246,0.12)' }}>
            <div className="stat-icon">📋</div>
            <div className="stat-label">Transactions</div>
            <div className="stat-value">{summary?.categoryBreakdown?.reduce((s,c) => s + c.count, 0) || 0}</div>
            <div className="stat-sub">This month</div>
          </div>
        </div>

        {/* ---- 50-30-20 Rule Summary ---- */}
        {salary > 0 && insights?.rule503020 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <p className="card-title">50-30-20 Rule Analysis</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Needs (50%) · Wants (30%) · Savings (20%)
                </p>
              </div>
              <Link to="/insights" className="btn btn-secondary btn-sm">Full Report →</Link>
            </div>
            <div className="rule-grid">
              <div className="rule-item">
                <div className="rule-label">🏠 Needs</div>
                <div className="rule-percent" style={{ color: 'var(--accent-blue)' }}>
                  {insights.rule503020.needs.percent}%
                </div>
                <div className="rule-amount">{fmt(insights.rule503020.needs.actual)}</div>
                <div className="rule-ideal">Ideal: {fmt(insights.rule503020.needs.ideal)}</div>
              </div>
              <div className="rule-item">
                <div className="rule-label">🎭 Wants</div>
                <div className="rule-percent" style={{ color: 'var(--accent-orange)' }}>
                  {insights.rule503020.wants.percent}%
                </div>
                <div className="rule-amount">{fmt(insights.rule503020.wants.actual)}</div>
                <div className="rule-ideal">Ideal: {fmt(insights.rule503020.wants.ideal)}</div>
              </div>
              <div className="rule-item">
                <div className="rule-label">🐷 Savings</div>
                <div className="rule-percent" style={{ color: savings >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                  {insights.rule503020.savings.percent}%
                </div>
                <div className="rule-amount">{fmt(insights.rule503020.savings.actual)}</div>
                <div className="rule-ideal">Ideal: {fmt(insights.rule503020.savings.ideal)}</div>
              </div>
            </div>
          </div>
        )}

        {/* ---- Charts ---- */}
        <div className="charts-grid">
          {/* Pie Chart */}
          <div className="chart-card">
            <p className="chart-title">📊 Spending by Category</p>
            {pieData.length === 0 ? (
              <div className="empty-state" style={{ padding: '30px 20px' }}>
                <div className="empty-icon">📭</div>
                <p className="empty-title">No expenses yet</p>
                <p className="empty-text">Add your first expense to see the chart</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 8 }}>
                  {pieData.map((d, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.fill, flexShrink: 0 }} />
                      {d.name}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Bar Chart */}
          <div className="chart-card">
            <p className="chart-title">📈 Monthly Trend (Last 6 Months)</p>
            {barData.length === 0 ? (
              <div className="empty-state" style={{ padding: '30px 20px' }}>
                <div className="empty-icon">📭</div>
                <p className="empty-title">Not enough data</p>
                <p className="empty-text">Track expenses for a few months to see trends</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                  <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="Expenses" fill="var(--accent-green)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* ---- Recommendations ---- */}
        {insights?.recommendations?.length > 0 && (
          <div className="card">
            <p className="card-title">💡 Recommendations</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {insights.recommendations.map((rec, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, padding: '10px 12px',
                  background: 'var(--bg-input)', borderRadius: 8,
                  fontSize: '0.875rem', color: 'var(--text-secondary)'
                }}>
                  <span style={{ flexShrink: 0 }}>{rec.icon}</span>
                  <span>{rec.message}</span>
                </div>
              ))}
            </div>
            {insights?.predictedNextMonth && (
              <div style={{
                marginTop: 12, padding: '10px 12px',
                background: 'var(--accent-blue-dim)', border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: 8, fontSize: '0.875rem', color: 'var(--accent-blue)'
              }}>
                🔮 <strong>Next month prediction:</strong> Based on your recent spending, you may spend around <strong>{fmt(insights.predictedNextMonth)}</strong>.
              </div>
            )}
          </div>
        )}

        {/* Quick actions */}
        {salary === 0 && (
          <div style={{
            marginTop: 16, padding: '16px 20px',
            background: 'var(--accent-orange-dim)', border: '1px solid rgba(249,115,22,0.2)',
            borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', gap: 12, flexWrap: 'wrap'
          }}>
            <p style={{ color: 'var(--accent-orange)', fontSize: '0.875rem' }}>
              ⚠️ <strong>Set your monthly salary</strong> to unlock smart insights and budget analysis!
            </p>
            <Link to="/profile" className="btn btn-sm" style={{ background: 'var(--accent-orange)', color: 'white' }}>
              Update Profile →
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
