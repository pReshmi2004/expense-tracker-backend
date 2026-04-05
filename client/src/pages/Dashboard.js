import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseForm  from '../components/ExpenseForm';
import ExpenseTable from '../components/ExpenseTable';
import MetricCards  from '../components/MetricCards';
import Charts       from '../components/Charts';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const {
    expenses, loading, total, page, setPage, filters,
    applyFilter, addExpense, updateExpense, deleteExpense,
  } = useExpenses();

  const [editData,    setEditData]    = useState(null);
  const [refreshKey,  setRefreshKey]  = useState(0);

  const handleSubmit = async (formData) => {
    if (editData) {
      await updateExpense(editData._id, formData);
      setEditData(null);
    } else {
      await addExpense(formData);
    }
    setRefreshKey(k => k + 1);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this transaction?')) {
      await deleteExpense(id);
      setRefreshKey(k => k + 1);
    }
  };

  return (
    <div style={styles.page}>
      {/* ── Header ── */}
      <header style={styles.header}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={styles.logo}>₹</div>
          <div>
            <div style={styles.appName}>Expense Tracker</div>
            <div style={styles.tagline}>React + MERN Stack</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <span style={styles.userBadge}>👤 {user?.name}</span>
          <button onClick={logout} style={styles.btnLogout}>Logout</button>
        </div>
      </header>

      <div style={styles.container}>
        {/* ── Metric cards ── */}
        <MetricCards refreshKey={refreshKey} />

        {/* ── Main grid ── */}
        <div style={styles.grid2}>
          <div style={styles.formCard}>
            <ExpenseForm
              onSubmit={handleSubmit}
              editData={editData}
              onCancel={() => setEditData(null)}
            />
          </div>
          <Charts />
        </div>

        {/* ── Transactions table ── */}
        <ExpenseTable
          expenses={expenses}
          loading={loading}
          total={total}
          page={page}
          setPage={setPage}
          filters={filters}
          onFilter={applyFilter}
          onEdit={setEditData}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

const styles = {
  page:      { minHeight:'100vh', background:'#f9fafb' },
  header:    { background:'#fff', borderBottom:'1px solid #e5e7eb', padding:'12px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', position:'sticky', top:0, zIndex:10 },
  logo:      { width:36, height:36, background:'#1D9E75', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:18 },
  appName:   { fontWeight:600, fontSize:16, color:'#111827' },
  tagline:   { fontSize:11, color:'#9ca3af' },
  userBadge: { fontSize:13, color:'#374151', background:'#f3f4f6', padding:'4px 10px', borderRadius:8 },
  btnLogout: { padding:'6px 14px', fontSize:13, border:'1px solid #e5e7eb', borderRadius:8, cursor:'pointer', background:'transparent', color:'#374151' },
  container: { maxWidth:1100, margin:'0 auto', padding:'24px 16px' },
  grid2:     { display:'grid', gridTemplateColumns:'340px 1fr', gap:14, marginBottom:14 },
  formCard:  { background:'#fff', border:'1px solid #e5e7eb', borderRadius:12, padding:'1rem 1.25rem' },
};
