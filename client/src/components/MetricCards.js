import React, { useEffect, useState } from 'react';
import { summaryAPI } from '../utils/api';
import { formatINR } from '../utils/helpers';

export default function MetricCards({ refreshKey }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    summaryAPI.overview().then(r => setData(r.data.data)).catch(console.error);
  }, [refreshKey]);

  if (!data) return <div style={styles.skeleton}>Loading…</div>;

  const cards = [
    { label:'Balance',       value: formatINR(data.balance),      color: data.balance >= 0 ? '#0F6E56' : '#A32D2D' },
    { label:'Total income',  value: formatINR(data.totalIncome),  color: '#0F6E56' },
    { label:'Total expenses',value: formatINR(data.totalExpense), color: '#A32D2D' },
    { label:'Transactions',  value: data.totalCount,              color: '#374151' },
  ];

  return (
    <div style={styles.grid}>
      {cards.map(c => (
        <div key={c.label} style={styles.card}>
          <div style={styles.label}>{c.label}</div>
          <div style={{ ...styles.value, color: c.color }}>{c.value}</div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid:    { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:'1rem' },
  card:    { background:'#f9fafb', borderRadius:10, padding:'12px 16px', border:'1px solid #f3f4f6' },
  label:   { fontSize:11, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 },
  value:   { fontSize:22, fontWeight:600 },
  skeleton:{ color:'#9ca3af', padding:16 },
};
