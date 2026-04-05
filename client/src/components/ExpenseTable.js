import React from 'react';
import { formatINR } from '../utils/helpers';
import { exportToCSV } from '../utils/helpers';

const CATEGORIES = [
  'Food & Dining','Transport','Housing','Shopping',
  'Entertainment','Healthcare','Utilities','Education','Travel','Other',
];

const CAT_COLORS = {
  'Food & Dining':'#3266ad','Transport':'#1D9E75','Housing':'#BA7517',
  'Shopping':'#9B59B6','Entertainment':'#E91E8C','Healthcare':'#A32D2D',
  'Utilities':'#00838F','Education':'#5D4037','Travel':'#E64A19','Other':'#78909C',
};

export default function ExpenseTable({ expenses, filters, onFilter, onEdit, onDelete, loading, total, page, setPage }) {
  const LIMIT = 20;
  const pages = Math.ceil(total / LIMIT);

  return (
    <div style={styles.card}>
      {/* ── Filter bar ── */}
      <div style={styles.filterBar}>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', flex:1 }}>
          <input placeholder="Search…" value={filters.search}
            onChange={e => onFilter('search', e.target.value)}
            style={{ ...styles.input, width: 160 }} />
          <select value={filters.category} onChange={e => onFilter('category', e.target.value)} style={styles.input}>
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={filters.type} onChange={e => onFilter('type', e.target.value)} style={styles.input}>
            <option value="">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input type="date" value={filters.startDate} onChange={e => onFilter('startDate', e.target.value)} style={styles.input} />
          <input type="date" value={filters.endDate} onChange={e => onFilter('endDate', e.target.value)} style={styles.input} />
        </div>
        <button onClick={() => exportToCSV(expenses)} style={styles.btnOutline}>
          ↓ CSV
        </button>
      </div>

      {/* ── Table ── */}
      <div style={{ overflowX:'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr>
              {['Date','Description','Category','Type','Amount',''].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={styles.empty}>Loading…</td></tr>
            ) : expenses.length === 0 ? (
              <tr><td colSpan={6} style={styles.empty}>No transactions found.</td></tr>
            ) : (
              expenses.map(e => (
                <tr key={e._id} style={styles.tr}>
                  <td style={styles.td}>
                    <span style={{ color:'#6b7280', fontSize:12 }}>
                      {new Date(e.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
                    </span>
                  </td>
                  <td style={{ ...styles.td, fontWeight:500 }}>{e.description}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: (CAT_COLORS[e.category]||'#78909C')+'22', color: CAT_COLORS[e.category]||'#78909C' }}>
                      {e.category}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: e.type==='income'?'#E1F5EE':'#FCEBEB', color: e.type==='income'?'#085041':'#791F1F' }}>
                      {e.type}
                    </span>
                  </td>
                  <td style={{ ...styles.td, textAlign:'right', fontWeight:600, color: e.type==='income'?'#0F6E56':'#A32D2D' }}>
                    {e.type==='income'?'+':'−'}{formatINR(e.amount)}
                  </td>
                  <td style={{ ...styles.td, textAlign:'right' }}>
                    <button onClick={() => onEdit(e)} style={styles.btnSm}>Edit</button>
                    <button onClick={() => onDelete(e._id)} style={{ ...styles.btnSm, color:'#A32D2D', marginLeft:4 }}>Del</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {pages > 1 && (
        <div style={{ display:'flex', justifyContent:'center', gap:6, marginTop:12 }}>
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              style={{ ...styles.btnSm, background: p===page?'#1D9E75':'transparent', color: p===page?'#fff':'#374151', border:'1px solid #d1d5db' }}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  card:      { background:'#fff', border:'1px solid #e5e7eb', borderRadius:12, overflow:'hidden' },
  filterBar: { display:'flex', gap:10, padding:'12px 16px', borderBottom:'1px solid #f3f4f6', alignItems:'center', flexWrap:'wrap', background:'#fafafa' },
  input:     { padding:'6px 10px', border:'1px solid #d1d5db', borderRadius:8, fontSize:13, outline:'none' },
  btnOutline:{ padding:'6px 14px', border:'1px solid #d1d5db', borderRadius:8, fontSize:13, cursor:'pointer', background:'#fff', fontWeight:500 },
  table:     { width:'100%', borderCollapse:'collapse' },
  th:        { fontSize:11, fontWeight:600, color:'#9ca3af', textAlign:'left', padding:'8px 14px', borderBottom:'1px solid #f3f4f6', textTransform:'uppercase', letterSpacing:'0.05em' },
  td:        { padding:'10px 14px', borderBottom:'1px solid #f9fafb', fontSize:14, color:'#111827' },
  tr:        { transition:'background 0.1s' },
  badge:     { display:'inline-block', fontSize:11, padding:'2px 8px', borderRadius:100, fontWeight:500 },
  btnSm:     { padding:'4px 10px', fontSize:12, border:'1px solid #e5e7eb', borderRadius:6, cursor:'pointer', background:'transparent' },
  empty:     { textAlign:'center', padding:32, color:'#9ca3af', fontSize:14 },
};
