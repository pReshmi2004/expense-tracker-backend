import React, { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { summaryAPI } from '../utils/api';
import { formatINR } from '../utils/helpers';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

const CAT_COLORS = ['#3266ad','#1D9E75','#E24B4A','#EF9F27','#9B59B6','#E91E8C','#00BCD4','#8BC34A','#FF5722','#78909C'];

export default function Charts() {
  const [monthly,  setMonthly]  = useState(null);
  const [catData,  setCatData]  = useState(null);
  const [trend,    setTrend]    = useState(null);
  const [activeTab, setTab]     = useState('monthly');

  useEffect(() => {
    summaryAPI.monthly(6).then(r => setMonthly(r.data.data)).catch(console.error);
    summaryAPI.byCategory({ type:'expense' }).then(r => setCatData(r.data.data)).catch(console.error);
    summaryAPI.trend(30).then(r => setTrend(r.data.data)).catch(console.error);
  }, []);

  const tabs = ['monthly', 'category', 'trend'];

  return (
    <div style={styles.card}>
      <div style={styles.tabBar}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...styles.tab, ...(activeTab===t ? styles.tabActive : {}) }}>
            {t === 'monthly' ? 'Monthly' : t === 'category' ? 'By category' : 'Trend'}
          </button>
        ))}
      </div>

      {activeTab === 'monthly' && monthly && (
        <div style={styles.chartWrap}>
          <Bar
            data={{
              labels: monthly.map(m => m.label),
              datasets: [
                { label:'Income',  data: monthly.map(m=>m.income),  backgroundColor:'#1D9E7599', borderRadius:4 },
                { label:'Expense', data: monthly.map(m=>m.expense), backgroundColor:'#E24B4A99', borderRadius:4 },
              ],
            }}
            options={{
              responsive:true, maintainAspectRatio:false,
              plugins:{ legend:{ position:'bottom', labels:{ font:{ size:12 }, boxWidth:12 }}},
              scales:{ y:{ ticks:{ callback: v => '₹'+v.toLocaleString('en-IN'), font:{size:11}}}},
            }}
          />
        </div>
      )}

      {activeTab === 'category' && catData && (
        <div style={{ display:'flex', gap:20, alignItems:'center', padding:'0 8px' }}>
          <div style={{ width:200, height:200, flexShrink:0 }}>
            <Doughnut
              data={{
                labels: catData.map(c=>c.category),
                datasets:[{ data: catData.map(c=>c.total), backgroundColor: catData.map((_,i)=>CAT_COLORS[i%CAT_COLORS.length]), borderWidth:2 }],
              }}
              options={{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false}}, cutout:'60%' }}
            />
          </div>
          <div style={{ flex:1, fontSize:13 }}>
            {catData.map((c,i) => (
              <div key={c.category} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ width:10, height:10, borderRadius:2, background:CAT_COLORS[i%CAT_COLORS.length], display:'inline-block' }} />
                  {c.category}
                </span>
                <span style={{ color:'#6b7280' }}>{c.percentage}% — {formatINR(c.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'trend' && trend && (
        <div style={styles.chartWrap}>
          <Line
            data={{
              labels: trend.map(t => new Date(t.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})),
              datasets:[{
                label:'Balance', data: trend.map(t=>t.balance),
                borderColor:'#3266ad', backgroundColor:'#3266ad22', fill:true, tension:0.4,
                pointRadius:3, pointBackgroundColor:'#3266ad',
              }],
            }}
            options={{
              responsive:true, maintainAspectRatio:false,
              plugins:{ legend:{display:false}},
              scales:{ x:{ ticks:{ font:{size:10}, maxRotation:35, autoSkip:true }},
                       y:{ ticks:{ callback: v=>'₹'+v.toLocaleString('en-IN'), font:{size:11}}}},
            }}
          />
        </div>
      )}
    </div>
  );
}

const styles = {
  card:      { background:'#fff', border:'1px solid #e5e7eb', borderRadius:12, padding:'1rem 1.25rem' },
  tabBar:    { display:'flex', gap:4, marginBottom:14 },
  tab:       { padding:'5px 14px', fontSize:13, borderRadius:8, cursor:'pointer', border:'1px solid transparent', color:'#6b7280', background:'transparent' },
  tabActive: { border:'1px solid #d1d5db', background:'#f9fafb', color:'#111827', fontWeight:500 },
  chartWrap: { position:'relative', height:240 },
};
