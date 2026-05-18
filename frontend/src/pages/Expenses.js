// ============================================
// src/pages/Expenses.js
// ============================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getExpenses, deleteExpense, updateExpense } from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Food', 'Rent', 'Travel', 'Entertainment', 'Healthcare', 'Shopping', 'Others'];
const CATEGORY_ICONS = {
  Food: '🍔', Rent: '🏠', Travel: '✈️', Entertainment: '🎭',
  Healthcare: '💊', Shopping: '🛍️', Others: '📌'
};
const MONTHS = [
  { value: '', label: 'All Months' },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(0, i).toLocaleString('default', { month: 'long' })
  }))
];

const fmt = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });
  const [editModal, setEditModal] = useState(null); // expense being edited
  const [deleteId, setDeleteId] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page };
      if (filters.category) params.category = filters.category;
      if (filters.month) params.month = filters.month;
      if (filters.year) params.year = filters.year;

      const { data } = await getExpenses(params);
      setExpenses(data.expenses);
      setPagination(p => ({ ...p, pages: data.pages, total: data.total }));
    } catch {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleFilterChange = (key, val) => {
    setFilters(prev => ({ ...prev, [key]: val }));
    setPagination(p => ({ ...p, page: 1 }));
  };

  const handleDelete = async (id) => {
    try {
      await deleteExpense(id);
      toast.success('Expense deleted');
      setDeleteId(null);
      fetchExpenses();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEditSave = async () => {
    try {
      await updateExpense(editModal._id, {
        amount: editModal.amount,
        category: editModal.category,
        description: editModal.description,
        date: editModal.date
      });
      toast.success('Expense updated!');
      setEditModal(null);
      fetchExpenses();
    } catch {
      toast.error('Failed to update');
    }
  };

  const totalShown = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="flex-between">
          <div>
            <h2>Expenses</h2>
            <p>Manage and review all your expenses</p>
          </div>
          <Link to="/add-expense" className="btn btn-primary">➕ Add Expense</Link>
        </div>
      </div>

      <div className="page-content">
        {/* ---- Filters ---- */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: '1', minWidth: 140 }}>
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={filters.category}
                onChange={e => handleFilterChange('category', e.target.value)}
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c === 'All' ? '' : c}>{c}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: '1', minWidth: 140 }}>
              <label className="form-label">Month</label>
              <select
                className="form-select"
                value={filters.month}
                onChange={e => handleFilterChange('month', e.target.value)}
              >
                {MONTHS.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: '1', minWidth: 100 }}>
              <label className="form-label">Year</label>
              <select
                className="form-select"
                value={filters.year}
                onChange={e => handleFilterChange('year', e.target.value)}
              >
                {[2023, 2024, 2025, 2026].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => setFilters({ category: '', month: '', year: '' })}
            >
              🔄 Clear
            </button>
          </div>
        </div>

        {/* ---- Summary Strip ---- */}
        {!loading && expenses.length > 0 && (
          <div style={{
            display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap'
          }}>
            <div style={{ padding: '8px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Showing: </span>
              <strong style={{ color: 'var(--text-primary)' }}>{expenses.length} of {pagination.total}</strong>
            </div>
            <div style={{ padding: '8px 14px', background: 'var(--accent-orange-dim)', border: '1px solid rgba(249,115,22,0.2)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--accent-orange)' }}>
              <strong>Total: {fmt(totalShown)}</strong>
            </div>
          </div>
        )}

        {/* ---- Table ---- */}
        <div className="card">
          {loading ? (
            <div style={{ padding: '30px 0' }}>
              {[1,2,3,4,5].map(i => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div className="skeleton" style={{ height: 16, flex: 1 }}></div>
                  <div className="skeleton" style={{ height: 16, width: 80 }}></div>
                  <div className="skeleton" style={{ height: 16, width: 60 }}></div>
                </div>
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💳</div>
              <p className="empty-title">No expenses found</p>
              <p className="empty-text">Try changing your filters or add a new expense</p>
              <Link to="/add-expense" className="btn btn-primary" style={{ marginTop: 16 }}>
                ➕ Add First Expense
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map(exp => (
                    <tr key={exp._id}>
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {new Date(exp.date).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })}
                      </td>
                      <td>
                        <span className={`category-badge category-${exp.category}`}>
                          {CATEGORY_ICONS[exp.category]} {exp.category}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: 200 }} className="truncate">
                        {exp.description || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td>
                        <strong style={{ color: 'var(--accent-orange)' }}>{fmt(exp.amount)}</strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditModal({ ...exp, date: exp.date?.slice(0,10) })}
                          >
                            ✏️
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeleteId(exp._id)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, paddingTop: 16 }}>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === pagination.page ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPagination(prev => ({ ...prev, page: p }))}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ---- Edit Modal ---- */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">✏️ Edit Expense</h3>
              <button className="modal-close" onClick={() => setEditModal(null)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input type="number" className="form-input" value={editModal.amount}
                onChange={e => setEditModal(prev => ({ ...prev, amount: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={editModal.category}
                onChange={e => setEditModal(prev => ({ ...prev, category: e.target.value }))}>
                {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input type="text" className="form-input" value={editModal.description || ''}
                onChange={e => setEditModal(prev => ({ ...prev, description: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-input" value={editModal.date}
                onChange={e => setEditModal(prev => ({ ...prev, date: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleEditSave}>Save Changes</button>
              <button className="btn btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ---- Delete Confirm Modal ---- */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', padding: '8px 0 20px' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🗑️</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: 8 }}>Delete Expense?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                This action cannot be undone.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleDelete(deleteId)}>
                Yes, Delete
              </button>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
