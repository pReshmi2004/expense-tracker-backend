import React, { useState, useEffect } from 'react';

const CATEGORIES = [
  'Food & Dining','Transport','Housing','Shopping',
  'Entertainment','Healthcare','Utilities','Education','Travel','Other',
];

const empty = {
  description: '', amount: '', date: new Date().toISOString().slice(0, 10),
  category: '', type: 'expense', notes: '',
};

export default function ExpenseForm({ onSubmit, editData, onCancel }) {
  const [form,   setForm]   = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        description: editData.description,
        amount:      editData.amount,
        date:        editData.date?.slice(0, 10) || '',
        category:    editData.category,
        type:        editData.type,
        notes:       editData.notes || '',
      });
    } else {
      setForm(empty);
    }
    setErrors({});
  }, [editData]);

  const validate = () => {
    const e = {};
    if (!form.description.trim())       e.description = 'Required';
    if (!form.amount || form.amount <= 0) e.amount    = 'Must be > 0';
    if (!form.date)                     e.date        = 'Required';
    if (!form.category)                 e.category    = 'Required';
    return e;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      await onSubmit({ ...form, amount: parseFloat(form.amount) });
      if (!editData) setForm(empty);
    } finally {
      setSaving(false);
    }
  };

  const field = (label, name, type = 'text', extra = {}) => (
    <div style={styles.group}>
      <label style={styles.label}>{label}</label>
      <input
        name={name} type={type} value={form[name]}
        onChange={handleChange} style={{
          ...styles.input,
          borderColor: errors[name] ? '#E24B4A' : '#d1d5db',
        }}
        {...extra}
      />
      {errors[name] && <span style={styles.error}>{errors[name]}</span>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.heading}>{editData ? 'Edit transaction' : 'Add transaction'}</h3>

      {field('Description', 'description', 'text', { placeholder: 'e.g. Swiggy dinner' })}

      <div style={styles.row}>
        {field('Amount (₹)', 'amount', 'number', { placeholder: '0', min: '0.01', step: '0.01' })}
        {field('Date', 'date', 'date')}
      </div>

      <div style={styles.row}>
        <div style={styles.group}>
          <label style={styles.label}>Category</label>
          <select name="category" value={form.category} onChange={handleChange}
            style={{ ...styles.input, borderColor: errors.category ? '#E24B4A' : '#d1d5db' }}>
            <option value="">Select…</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.category && <span style={styles.error}>{errors.category}</span>}
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Type</label>
          <select name="type" value={form.type} onChange={handleChange} style={styles.input}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
      </div>

      <div style={styles.group}>
        <label style={styles.label}>Notes (optional)</label>
        <textarea name="notes" value={form.notes} onChange={handleChange}
          rows={2} placeholder="Any additional notes…"
          style={{ ...styles.input, resize: 'vertical', minHeight: 56 }} />
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button type="submit" disabled={saving} style={styles.btnPrimary}>
          {saving ? 'Saving…' : editData ? 'Update' : 'Add'}
        </button>
        {editData && (
          <button type="button" onClick={onCancel} style={styles.btnSecondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

const styles = {
  form:        { display: 'flex', flexDirection: 'column', gap: 10 },
  heading:     { fontSize: 15, fontWeight: 600, marginBottom: 4, color: '#111827' },
  group:       { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  row:         { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  label:       { fontSize: 12, color: '#6b7280', fontWeight: 500 },
  input:       { padding: '7px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, outline: 'none', background: '#fff', width: '100%' },
  error:       { fontSize: 11, color: '#E24B4A' },
  btnPrimary:  { padding: '8px 18px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 },
  btnSecondary:{ padding: '8px 14px', background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, cursor: 'pointer' },
};
