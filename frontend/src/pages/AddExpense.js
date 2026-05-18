// ============================================
// src/pages/AddExpense.js
// ============================================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { addExpense } from '../utils/api';

const CATEGORIES = [
  { value: 'Food',          icon: '🍔', label: 'Food & Dining',    type: 'need' },
  { value: 'Rent',          icon: '🏠', label: 'Rent & Housing',   type: 'need' },
  { value: 'Healthcare',    icon: '💊', label: 'Healthcare',       type: 'need' },
  { value: 'Travel',        icon: '✈️', label: 'Travel',           type: 'want' },
  { value: 'Entertainment', icon: '🎭', label: 'Entertainment',    type: 'want' },
  { value: 'Shopping',      icon: '🛍️', label: 'Shopping',         type: 'want' },
  { value: 'Others',        icon: '📌', label: 'Others',           type: 'want' },
];

export default function AddExpense() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().slice(0, 10),
    type: 'want'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const selectCategory = (cat) => {
    setForm(prev => ({ ...prev, category: cat.value, type: cat.type }));
    setErrors(prev => ({ ...prev, category: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Enter a valid amount';
    if (!form.category) errs.category = 'Please select a category';
    if (!form.date) errs.date = 'Date is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await addExpense({ ...form, amount: Number(form.amount) });
      toast.success('Expense added successfully! 💰');
      navigate('/expenses');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Add Expense</h2>
        <p>Record a new expense to track your spending</p>
      </div>

      <div className="page-content">
        <div style={{ maxWidth: 600 }}>
          <form onSubmit={handleSubmit}>

            {/* ---- Amount ---- */}
            <div className="card" style={{ marginBottom: 20 }}>
              <p className="card-title">💸 Expense Details</p>

              <div className="form-group">
                <label className="form-label">Amount (₹) *</label>
                <input
                  type="number"
                  name="amount"
                  className="form-input"
                  placeholder="Enter amount, e.g. 500"
                  value={form.amount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  style={{ fontSize: '1.1rem', fontWeight: 600 }}
                />
                {errors.amount && <p className="form-error">{errors.amount}</p>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    type="date"
                    name="date"
                    className="form-input"
                    value={form.date}
                    onChange={handleChange}
                    max={new Date().toISOString().slice(0, 10)}
                  />
                  {errors.date && <p className="form-error">{errors.date}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select
                    name="type"
                    className="form-select"
                    value={form.type}
                    onChange={handleChange}
                  >
                    <option value="need">Need (Essential)</option>
                    <option value="want">Want (Discretionary)</option>
                    <option value="saving">Saving</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <input
                  type="text"
                  name="description"
                  className="form-input"
                  placeholder="e.g. Lunch at office canteen"
                  value={form.description}
                  onChange={handleChange}
                  maxLength={200}
                />
              </div>
            </div>

            {/* ---- Category Grid ---- */}
            <div className="card" style={{ marginBottom: 20 }}>
              <p className="card-title">📁 Select Category *</p>
              {errors.category && <p className="form-error" style={{ marginBottom: 10 }}>{errors.category}</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                {CATEGORIES.map(cat => (
                  <button
                    type="button"
                    key={cat.value}
                    onClick={() => selectCategory(cat)}
                    style={{
                      padding: '14px 10px',
                      background: form.category === cat.value ? 'var(--accent-green-dim)' : 'var(--bg-input)',
                      border: `1px solid ${form.category === cat.value ? 'var(--accent-green)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-sm)',
                      color: form.category === cat.value ? 'var(--accent-green)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      fontFamily: 'var(--font-body)',
                      fontWeight: form.category === cat.value ? 600 : 400,
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{cat.icon}</span>
                    <span style={{ fontSize: '0.78rem' }}>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* ---- Submit ---- */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? '⏳ Saving...' : '💾 Save Expense'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => navigate('/expenses')}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
