import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_URL = 'https://expense-tracker-backend-n80r.onrender.com/api/expenses';
const CATEGORIES = ['Food', 'Bills', 'Entertainment', 'Other'];
const emptyForm = { title: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0, 10) };

const money = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount || 0);

function App() {
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchExpenses = useCallback(async () => {
    try {
      setError('');
      const response = await axios.get(API_URL);
      setExpenses(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load expenses. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const filteredExpenses = useMemo(
    () => filter === 'All' ? expenses : expenses.filter((item) => item.category === filter),
    [expenses, filter]
  );

  const total = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + Number(item.amount), 0),
    [filteredExpenses]
  );

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount),
      date: form.date || new Date().toISOString().slice(0, 10)
    };

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
        setNotice('Expense updated successfully.');
      } else {
        await axios.post(API_URL, payload);
        setNotice('Expense added successfully.');
      }
      resetForm();
      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.details || err.response?.data?.error || 'Could not save this expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      amount: String(item.amount),
      category: item.category,
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : ''
    });
    setNotice('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      setError('');
      await axios.delete(`${API_URL}/${id}`);
      setNotice('Expense deleted successfully.');
      if (editingId === id) resetForm();
      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete this expense.');
    }
  };

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Expense Tracker home">
          <span className="brand-mark">₹</span>
          <span>SpendWise</span>
        </a>
        <span className="topbar-note">PERSONAL FINANCE</span>
      </header>

      <section className="intro">
        <p className="eyebrow">YOUR MONEY, MADE CLEAR</p>
        <h1>Expense tracker</h1>
        <p className="subtitle">Keep track of your daily spending, one transaction at a time.</p>
      </section>

      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      <section className="summary-card">
        <div>
          <p className="summary-label">TOTAL {filter === 'All' ? 'EXPENSES' : `${filter.toUpperCase()} EXPENSES`}</p>
          <h2>{money(total)}</h2>
          <p className="summary-foot">{filteredExpenses.length} transaction{filteredExpenses.length === 1 ? '' : 's'} shown</p>
        </div>
        <div className="summary-icon" aria-hidden="true">↗</div>
      </section>

      <section className="content-grid">
        <section className="panel form-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">TRANSACTION DETAILS</p>
              <h2>{editingId ? 'Edit expense' : 'Add an expense'}</h2>
            </div>
            <span className="heading-icon">＋</span>
          </div>

          <form onSubmit={handleSubmit} className="expense-form">
            <label>
              Expense title
              <input name="title" value={form.title} onChange={updateField} placeholder="e.g. Groceries, Netflix" maxLength="100" required />
            </label>
            <label>
              Amount (₹)
              <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={updateField} placeholder="e.g. 500" required />
            </label>
            <div className="form-row">
              <label>
                Category
                <select name="category" value={form.category} onChange={updateField}>
                  {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label>
                Date
                <input name="date" type="date" value={form.date} onChange={updateField} />
              </label>
            </div>
            <div className="form-actions">
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update expense' : 'Add expense'}
              </button>
              {editingId && <button className="secondary-button" type="button" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </section>

        <section className="panel transactions-panel">
          <div className="transactions-heading">
            <div>
              <p className="eyebrow">YOUR ACTIVITY</p>
              <h2>Transactions</h2>
            </div>
            <label className="filter-control">
              <span>Filter</span>
              <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option>All</option>
                {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
          </div>

          {loading ? (
            <div className="empty-state">Loading your expenses...</div>
          ) : filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>No expenses yet</h3>
              <p>Add your first expense using the form.</p>
            </div>
          ) : (
            <div className="transaction-list">
              {filteredExpenses.map((item) => (
                <article className="transaction" key={item._id}>
                  <div className={`category-icon ${item.category.toLowerCase()}`}>
                    {item.category === 'Food' ? '🍽' : item.category === 'Bills' ? '🧾' : item.category === 'Entertainment' ? '🎬' : '🛍'}
                  </div>
                  <div className="transaction-info">
                    <h3>{item.title}</h3>
                    <p>{item.category} · {new Date(item.date).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="transaction-right">
                    <strong>{money(item.amount)}</strong>
                    <div className="item-actions">
                      <button type="button" onClick={() => handleEdit(item)} aria-label={`Edit ${item.title}`}>Edit</button>
                      <button type="button" onClick={() => handleDelete(item._id)} aria-label={`Delete ${item.title}`}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
      <footer>SpendWise · Built with MongoDB, Express, React and Node.js</footer>
    </main>
  );
}

export default App;
