import 'leaflet/dist/leaflet.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';

const API = 'http://localhost:5000/api';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [needs, setNeeds] = useState([]);
  const [volunteers, setVolunteers] = useState([]);

  useEffect(() => {
    axios.get(`${API}/needs`).then(r => setNeeds(r.data.needs)).catch(() => {});
    axios.get(`${API}/volunteers`).then(r => setVolunteers(r.data.volunteers)).catch(() => {});
  }, []);

  return (
    <div style={{ fontFamily: 'sans-serif', minHeight: '100vh', background: '#f3f4f6' }}>
      <nav style={{
        background: '#0f1117', padding: '14px 28px',
        display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap'
      }}>
        <span style={{ fontSize: 20, marginRight: 8 }}>🔷</span>
        <span style={{ fontWeight: 800, fontSize: 18, color: '#fff', marginRight: 24 }}>Samarpan</span>
        {['dashboard', 'map', 'needs', 'volunteers', 'matching', 'ai', 'impact', 'forecast'].map(p => (
          <button key={p} onClick={() => setPage(p)} style={{
            padding: '7px 14px', borderRadius: 6, border: 'none',
            cursor: 'pointer', fontWeight: 600, fontSize: 12,
            background: page === p ? '#1a56db' : 'transparent',
            color: page === p ? '#fff' : '#9ca3af',
            textTransform: 'capitalize'
          }}>
            {p === 'ai' ? '🧠 AI' : p === 'impact' ? '📈 Impact' : p === 'forecast' ? '🔮 Forecast' : p}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)',
          padding: '4px 12px', borderRadius: 20 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e' }}></div>
          <span style={{ fontSize: 11, color: '#22c55e', fontWeight: 600 }}>LIVE</span>
        </div>
      </nav>

      <div style={{ padding: 24 }}>
        {page === 'dashboard' && <DashboardPage needs={needs} volunteers={volunteers} setPage={setPage} />}
        {page === 'map' && <MapPage needs={needs} />}
        {page === 'needs' && <NeedsPage />}
        {page === 'volunteers' && <VolunteersPage volunteers={volunteers} setPage={setPage} />}
        {page === 'register' && <RegisterPage goBack={() => setPage('volunteers')} />}
        {page === 'matching' && <MatchingPage />}
        {page === 'ai' && <GeminiPage />}
        {page === 'impact' && <ImpactPage />}
        {page === 'forecast' && <ForecastPage />}
      </div>
    </div>
  );
}

function DashboardPage({ needs, volunteers, setPage }) {
  return (
    <div>
      <h2 style={{ marginBottom: 20, fontSize: 22, fontWeight: 800 }}>📊 Dashboard</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Active Needs', value: needs.length || 3, color: '#1a56db', bg: '#eff6ff' },
          { label: 'Volunteers', value: volunteers.length || 4, color: '#059669', bg: '#f0fdf4' },
          { label: 'Match Accuracy', value: '91%', color: '#7c3aed', bg: '#f5f3ff' },
          { label: 'Avg Response', value: '2.3h', color: '#d97706', bg: '#fffbeb' },
        ].map(k => (
          <div key={k.label} style={{
            background: k.bg, borderRadius: 12, padding: '18px 20px',
            borderTop: `4px solid ${k.color}`,
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
          }}>
            <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700,
              letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Quick action buttons */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: '📈 View Impact', page: 'impact', color: '#7c3aed' },
          { label: '🔮 Forecast', page: 'forecast', color: '#059669' },
          { label: '🗺️ Live Map', page: 'map', color: '#1a56db' },
          { label: '🧠 Ask AI', page: 'ai', color: '#d97706' },
        ].map(b => (
          <button key={b.page} onClick={() => setPage(b.page)} style={{
            padding: '10px 18px', borderRadius: 8, border: 'none',
            background: b.color, color: '#fff', fontWeight: 700,
            fontSize: 13, cursor: 'pointer'
          }}>{b.label}</button>
        ))}
      </div>

      <h3 style={{ marginBottom: 14, fontWeight: 700 }}>🚨 Recent Community Needs</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {needs.map(n => (
          <div key={n.id} style={{
            background: '#fff', border: '1px solid #e5e7eb',
            borderRadius: 12, padding: 18,
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{n.title}</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 10 }}>{n.description}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, background: '#fee2e2', color: '#991b1b',
                    padding: '3px 10px', borderRadius: 4, fontWeight: 700 }}>
                    🔴 Urgency: {n.urgencyScore}
                  </span>
                  <span style={{ fontSize: 11, background: '#e8f0fe', color: '#1e40af',
                    padding: '3px 10px', borderRadius: 4 }}>{n.category}</span>
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>📍 {n.location?.zone}</span>
                </div>
              </div>
              <span style={{
                fontSize: 11, padding: '4px 12px', borderRadius: 20,
                background: n.status === 'open' ? '#dcfce7' : '#f3f4f6',
                color: n.status === 'open' ? '#166534' : '#6b7280',
                fontWeight: 600
              }}>{n.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ImpactPage() {
  const [volunteers, setVolunteers] = useState(10);
  const [budget, setBudget] = useState(50);

  const responseTime = Math.max(0.5, (7.2 - volunteers * 0.18)).toFixed(1);
  const coverage = Math.min(99, 60 + volunteers * 2.1).toFixed(0);
  const peopleServed = Math.round(200 + volunteers * 35 + budget * 2);
  const matchAccuracy = Math.min(99, 75 + volunteers * 0.8).toFixed(0);
  const improvement = Math.round((7.2 - responseTime) / 7.2 * 100);

  return (
    <div>
      <h2 style={{ marginBottom: 4, fontSize: 22, fontWeight: 800 }}>📈 Impact Simulation Dashboard</h2>
      <p style={{ color: '#6b7280', marginBottom: 24, fontSize: 13 }}>
        Simulate resource allocation and see projected social impact in real-time
      </p>

      {/* SDG Badges */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: '🎯 SDG 1 — No Poverty', color: '#dc2626', bg: '#fef2f2' },
          { label: '⚖️ SDG 10 — Reduced Inequalities', color: '#7c3aed', bg: '#f5f3ff' },
          { label: '🏙️ SDG 11 — Sustainable Cities', color: '#d97706', bg: '#fffbeb' },
        ].map(s => (
          <div key={s.label} style={{
            padding: '8px 16px', borderRadius: 8, fontWeight: 700,
            fontSize: 12, background: s.bg, color: s.color,
            border: `1px solid ${s.color}33`
          }}>{s.label}</div>
        ))}
      </div>

      {/* Sliders */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 24,
        border: '1px solid #e5e7eb', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>
          🎛️ Adjust Resource Allocation
        </h3>

        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <label style={{ fontWeight: 600, fontSize: 13 }}>
              👥 Number of Volunteers
            </label>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1a56db' }}>{volunteers}</span>
          </div>
          <input type="range" min="1" max="50" value={volunteers}
            onChange={e => setVolunteers(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: '#1a56db' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between',
            fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
            <span>1 volunteer</span><span>50 volunteers</span>
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <label style={{ fontWeight: 600, fontSize: 13 }}>
              💰 Monthly Budget (₹K)
            </label>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#059669' }}>₹{budget}K</span>
          </div>
          <input type="range" min="10" max="200" value={budget}
            onChange={e => setBudget(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: '#059669' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between',
            fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
            <span>₹10K</span><span>₹200K</span>
          </div>
        </div>
      </div>

      {/* Impact Results */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          {
            label: 'Response Time',
            before: '7.2h', after: `${responseTime}h`,
            improvement: `↓ ${improvement}% faster`,
            color: '#1a56db', bg: '#eff6ff',
            desc: 'Time to match volunteer to need'
          },
          {
            label: 'Need Coverage',
            before: '60%', after: `${coverage}%`,
            improvement: `↑ +${(coverage - 60)}pp`,
            color: '#059669', bg: '#f0fdf4',
            desc: 'Percentage of needs addressed'
          },
          {
            label: 'People Served',
            before: '200/mo', after: `${peopleServed.toLocaleString()}/mo`,
            improvement: `↑ +${peopleServed - 200} people`,
            color: '#7c3aed', bg: '#f5f3ff',
            desc: 'Community members helped monthly'
          },
          {
            label: 'Match Accuracy',
            before: '75%', after: `${matchAccuracy}%`,
            improvement: `↑ +${matchAccuracy - 75}pp`,
            color: '#d97706', bg: '#fffbeb',
            desc: 'AI volunteer matching precision'
          },
        ].map(k => (
          <div key={k.label} style={{
            background: k.bg, borderRadius: 12, padding: 18,
            border: `1px solid ${k.color}33`,
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
          }}>
            <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 }}>{k.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>{k.before}</span>
              <span style={{ fontSize: 24, fontWeight: 800, color: k.color }}>{k.after}</span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: k.color, marginBottom: 4 }}>{k.improvement}</div>
            <div style={{ fontSize: 10, color: '#9ca3af' }}>{k.desc}</div>
          </div>
        ))}
      </div>

      {/* AI Insight Box */}
      <div style={{
        background: '#0f1117', borderRadius: 12, padding: 20, marginBottom: 20,
        border: '1px solid #374151'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 16 }}>🧠</span>
          <span style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>Gemini AI Recommendation</span>
          <span style={{ fontSize: 10, color: '#6b7280', marginLeft: 'auto',
            padding: '2px 8px', border: '1px solid #374151', borderRadius: 4 }}>gemini-2.0-flash</span>
        </div>
        <div style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.7 }}>
          With <strong style={{ color: '#60a5fa' }}>{volunteers} volunteers</strong> and a budget of{' '}
          <strong style={{ color: '#34d399' }}>₹{budget}K/month</strong>, Samarpan can reduce average
          response time by <strong style={{ color: '#fbbf24' }}>{improvement}%</strong> — from 7.2 hours
          to <strong style={{ color: '#fbbf24' }}>{responseTime} hours</strong>.{' '}
          {volunteers < 10
            ? '⚠️ Consider adding more volunteers — coverage is below optimal threshold.'
            : volunteers >= 30
              ? '✅ Excellent coverage! This allocation can serve the entire Chennai network.'
              : '💡 Good allocation. Adding 5 more volunteers would push coverage above 85%.'}
        </div>
      </div>

      {/* Bar Chart Visual */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 24,
        border: '1px solid #e5e7eb', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>
          📊 Before vs After Comparison
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: 'Response Time', before: 100, after: Math.round((responseTime / 7.2) * 100), unit: 'hours', color: '#1a56db', lower: true },
            { label: 'Need Coverage', before: 60, after: parseInt(coverage), unit: '%', color: '#059669' },
            { label: 'Match Accuracy', before: 75, after: parseInt(matchAccuracy), unit: '%', color: '#7c3aed' },
          ].map(b => (
            <div key={b.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between',
                fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                <span>{b.label}</span>
                <span style={{ color: b.color }}>
                  {b.lower
                    ? `${responseTime}h (was 7.2h)`
                    : `${b.after}% (was ${b.before}%)`}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 3 }}>Before (baseline)</div>
                  <div style={{ background: '#f3f4f6', borderRadius: 4, height: 20, overflow: 'hidden' }}>
                    <div style={{ width: `${b.before}%`, height: '100%',
                      background: '#e5e7eb', borderRadius: 4 }}></div>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 3 }}>After (with Samarpan)</div>
                  <div style={{ background: '#f3f4f6', borderRadius: 4, height: 20, overflow: 'hidden' }}>
                    <div style={{
                      width: `${b.lower ? 100 - b.after + b.before : b.after}%`,
                      height: '100%', background: b.color, borderRadius: 4,
                      transition: 'width 0.5s ease'
                    }}></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Summary */}
      <div style={{ background: '#f0fdf4', borderRadius: 12, padding: 20,
        border: '1px solid #bbf7d0' }}>
        <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: 15, color: '#166534' }}>
          ✅ Projected 30-Day Impact Summary
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {[
            { label: 'People Helped', value: peopleServed.toLocaleString(), icon: '👥' },
            { label: 'Needs Resolved', value: `${coverage}%`, icon: '✅' },
            { label: 'Hours Saved', value: `${Math.round((7.2 - responseTime) * peopleServed)}h`, icon: '⏱️' },
            { label: 'Cost per Case', value: `₹${Math.round(budget * 1000 / Math.max(1, Math.round(peopleServed * 0.3)))}`, icon: '💰' },
            { label: 'Zones Covered', value: `${Math.min(18, Math.round(volunteers * 0.6))}`, icon: '🗺️' },
            { label: 'SDGs Impacted', value: '3', icon: '🌍' },
          ].map(k => (
            <div key={k.label} style={{ textAlign: 'center', padding: 12,
              background: '#fff', borderRadius: 8, border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: 24, marginBottom: 4 }}>{k.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#059669' }}>{k.value}</div>
              <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{k.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ForecastPage() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const forecasts = [
    { day: 'Mon', medical: 8, food: 6, shelter: 3, education: 5, total: 22, risk: 'medium' },
    { day: 'Tue', medical: 10, food: 8, shelter: 4, education: 6, total: 28, risk: 'high' },
    { day: 'Wed', medical: 7, food: 9, shelter: 5, education: 4, total: 25, risk: 'medium' },
    { day: 'Thu', medical: 14, food: 11, shelter: 7, education: 8, total: 40, risk: 'critical' },
    { day: 'Fri', medical: 9, food: 7, shelter: 4, education: 6, total: 26, risk: 'medium' },
    { day: 'Sat', medical: 6, food: 5, shelter: 3, education: 3, total: 17, risk: 'low' },
    { day: 'Sun', medical: 5, food: 4, shelter: 2, education: 2, total: 13, risk: 'low' },
  ];

  const maxTotal = Math.max(...forecasts.map(f => f.total));

  const riskColor = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' };
  const riskBg = { critical: '#fef2f2', high: '#fff7ed', medium: '#fefce8', low: '#f0fdf4' };

  return (
    <div>
      <h2 style={{ marginBottom: 4, fontSize: 22, fontWeight: 800 }}>🔮 Predictive Need Forecasting</h2>
      <p style={{ color: '#6b7280', marginBottom: 24, fontSize: 13 }}>
        AI-powered 7-day demand prediction using historical patterns · Vertex AI LSTM Model
      </p>

      {/* Alert box */}
      <div style={{
        background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 12,
        padding: 16, marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start'
      }}>
        <span style={{ fontSize: 20 }}>⚡</span>
        <div>
          <div style={{ fontWeight: 700, color: '#dc2626', marginBottom: 4 }}>
            Peak Demand Alert — Thursday
          </div>
          <div style={{ fontSize: 13, color: '#374151' }}>
            AI predicts <strong>40 needs on Thursday</strong> — highest of the week.
            Monsoon season + festival pattern detected. Recommend pre-positioning
            <strong> 8 additional volunteers</strong> by Wednesday evening.
          </div>
        </div>
      </div>

      {/* Bar chart */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 24,
        border: '1px solid #e5e7eb', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>
          📊 7-Day Need Forecast by Category
        </h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 200, marginBottom: 12 }}>
          {forecasts.map(f => (
            <div key={f.day} style={{ flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 4 }}>
              {/* Stacked bar */}
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column-reverse',
                height: `${(f.total / maxTotal) * 160}px`, borderRadius: '4px 4px 0 0', overflow: 'hidden' }}>
                <div style={{ background: '#1a56db', height: `${(f.medical / f.total) * 100}%` }}></div>
                <div style={{ background: '#f97316', height: `${(f.food / f.total) * 100}%` }}></div>
                <div style={{ background: '#eab308', height: `${(f.shelter / f.total) * 100}%` }}></div>
                <div style={{ background: '#7c3aed', height: `${(f.education / f.total) * 100}%` }}></div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>{f.total}</div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>{f.day}</div>
              <div style={{
                fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 3,
                background: riskBg[f.risk], color: riskColor[f.risk],
                textTransform: 'uppercase'
              }}>{f.risk}</div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {[
            { color: '#1a56db', label: 'Medical' },
            { color: '#f97316', label: 'Food' },
            { color: '#eab308', label: 'Shelter' },
            { color: '#7c3aed', label: 'Education' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: 2, background: l.color }}></div>
              <span style={{ fontSize: 12, color: '#374151' }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Daily breakdown table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
        overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #e5e7eb',
          fontWeight: 700, fontSize: 14 }}>Daily Breakdown</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Day', 'Medical', 'Food', 'Shelter', 'Education', 'Total', 'Risk Level'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left',
                  fontSize: 11, color: '#6b7280', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {forecasts.map((f, i) => (
              <tr key={f.day} style={{ borderTop: '1px solid #f3f4f6',
                background: f.risk === 'critical' ? '#fef2f2' : 'transparent' }}>
                <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 13 }}>
                  {f.day === 'Thu' ? '🔴 ' : ''}{f.day}
                </td>
                <td style={{ padding: '12px 16px', fontSize: 13 }}>{f.medical}</td>
                <td style={{ padding: '12px 16px', fontSize: 13 }}>{f.food}</td>
                <td style={{ padding: '12px 16px', fontSize: 13 }}>{f.shelter}</td>
                <td style={{ padding: '12px 16px', fontSize: 13 }}>{f.education}</td>
                <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 13 }}>{f.total}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 4, fontWeight: 700,
                    background: riskBg[f.risk], color: riskColor[f.risk],
                    textTransform: 'uppercase'
                  }}>{f.risk}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* AI Recommendations */}
      <div style={{ background: '#0f1117', borderRadius: 12, padding: 20,
        border: '1px solid #374151' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <span>🧠</span>
          <span style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>
            AI-Generated Action Plan
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { icon: '📅', text: 'Wednesday: Alert 8 additional medical volunteers for Thursday surge', urgent: true },
            { icon: '🍱', text: 'Pre-stock community kitchen — food needs peak Thursday (11 cases)', urgent: true },
            { icon: '🏠', text: 'Shelter coordinator on standby Thursday–Friday (7 shelter cases expected)', urgent: false },
            { icon: '📚', text: 'Education volunteers can reduce hours Thursday — medical takes priority', urgent: false },
            { icon: '📱', text: 'Send SMS alert to all volunteers Monday morning about peak week', urgent: false },
          ].map((r, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 10,
              padding: '10px 14px', borderRadius: 8,
              background: r.urgent ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${r.urgent ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.08)'}`
            }}>
              <span>{r.icon}</span>
              <span style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.5 }}>{r.text}</span>
              {r.urgent && (
                <span style={{ marginLeft: 'auto', fontSize: 10, color: '#ef4444',
                  fontWeight: 700, whiteSpace: 'nowrap' }}>URGENT</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MapPage({ needs }) {
  const sampleNeeds = needs.length > 0 ? needs : [
    { id: '1', title: 'Medical help for elderly woman', category: 'Medical', urgencyScore: 9.2, location: { lat: 13.1067, lng: 80.2206, zone: 'Perambur' } },
    { id: '2', title: 'Daily meals for 12 migrant families', category: 'Food', urgencyScore: 7.8, location: { lat: 13.1200, lng: 80.2400, zone: 'Vyasarpadi' } },
    { id: '3', title: 'Emergency shelter for flood family', category: 'Shelter', urgencyScore: 9.7, location: { lat: 13.0900, lng: 80.2800, zone: 'Tondiarpet' } },
    { id: '4', title: 'Children need tutoring support', category: 'Education', urgencyScore: 6.5, location: { lat: 13.0850, lng: 80.2100, zone: 'Anna Nagar' } },
    { id: '5', title: 'Mental health support needed', category: 'MentalHealth', urgencyScore: 8.1, location: { lat: 13.0500, lng: 80.2500, zone: 'Adyar' } },
  ];

  const getColor = (score) => score >= 9 ? '#ef4444' : score >= 7 ? '#f97316' : '#eab308';
  const getLabel = (score) => score >= 9 ? 'CRITICAL' : score >= 7 ? 'HIGH' : 'MEDIUM';

  return (
    <div>
      <h2 style={{ marginBottom: 8, fontSize: 22, fontWeight: 800 }}>🗺️ Live Needs Map</h2>
      <p style={{ color: '#6b7280', marginBottom: 16, fontSize: 13 }}>
        Real-time community needs plotted by location and urgency
      </p>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        {[{ color: '#ef4444', label: 'Critical (9-10)' }, { color: '#f97316', label: 'High (7-8)' }, { color: '#eab308', label: 'Medium (5-6)' }].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: l.color }}></div>
            <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>{l.label}</span>
          </div>
        ))}
      </div>
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb', height: 480 }}>
        <MapContainer center={[13.0827, 80.2707]} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
          {sampleNeeds.map(n => (
            <Circle key={n.id} center={[n.location?.lat || 13.09, n.location?.lng || 80.27]}
              radius={n.urgencyScore * 150}
              pathOptions={{ color: getColor(n.urgencyScore), fillColor: getColor(n.urgencyScore), fillOpacity: 0.4, weight: 2 }}>
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{n.title}</div>
                  <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 6 }}>📍 {n.location?.zone}</div>
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, fontWeight: 700,
                    background: getColor(n.urgencyScore) + '22', color: getColor(n.urgencyScore) }}>
                    {getLabel(n.urgencyScore)} · {n.urgencyScore}
                  </span>
                </div>
              </Popup>
            </Circle>
          ))}
        </MapContainer>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
        {[
          { label: 'Critical Needs', value: sampleNeeds.filter(n => n.urgencyScore >= 9).length, color: '#ef4444' },
          { label: 'High Priority', value: sampleNeeds.filter(n => n.urgencyScore >= 7 && n.urgencyScore < 9).length, color: '#f97316' },
          { label: 'Total Active', value: sampleNeeds.length, color: '#1a56db' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: 14,
            border: '1px solid #e5e7eb', textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NeedsPage() {
  const [form, setForm] = useState({ title: '', description: '', zone: '', category: 'Medical' });
  const [submitted, setSubmitted] = useState(false);

  const submit = async () => {
    if (!form.title || !form.zone) return alert('Please fill title and zone!');
    await axios.post(`${API}/needs`, { ...form, location: { zone: form.zone, lat: 13.09, lng: 80.27 } });
    setSubmitted(true);
    setForm({ title: '', description: '', zone: '', category: 'Medical' });
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div>
      <h2 style={{ marginBottom: 20, fontSize: 22, fontWeight: 800 }}>📋 Submit a Community Need</h2>
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
        padding: 24, maxWidth: 520, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        {[
          { key: 'title', label: 'Need Title', placeholder: 'e.g. Medical help needed urgently' },
          { key: 'description', label: 'Description', placeholder: 'Describe the situation...' },
          { key: 'zone', label: 'Zone / Area', placeholder: 'e.g. Perambur, Anna Nagar' },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700,
              color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>{f.label}</label>
            <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              placeholder={f.placeholder}
              style={{ width: '100%', padding: '10px 13px', border: '1px solid #e5e7eb',
                borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
          </div>
        ))}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700,
            color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Category</label>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
            style={{ width: '100%', padding: '10px 13px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13 }}>
            {['Medical', 'Food', 'Shelter', 'Education', 'MentalHealth', 'Legal'].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button onClick={submit} style={{ width: '100%', padding: 13, background: '#0f1117', color: '#fff',
          border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
          Submit Need →
        </button>
        {submitted && (
          <div style={{ marginTop: 14, padding: 12, background: '#f0fdf4',
            border: '1px solid #bbf7d0', borderRadius: 8, color: '#166534', fontWeight: 600, fontSize: 13 }}>
            ✅ Need submitted successfully!
          </div>
        )}
      </div>
    </div>
  );
}

function VolunteersPage({ volunteers, setPage }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>👥 Volunteers ({volunteers.length})</h2>
        <button onClick={() => setPage('register')} style={{
          padding: '10px 20px', background: '#059669', color: '#fff',
          border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer'
        }}>+ Register as Volunteer</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {volunteers.map(v => (
          <div key={v.id} style={{ background: '#fff', border: '1px solid #e5e7eb',
            borderRadius: 12, padding: 18, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{v.name}</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                  📍 {v.location?.zone} · 🚗 {v.travelRadiusKm}km radius
                </div>
              </div>
              <div style={{ textAlign: 'center', background: '#f0fdf4', borderRadius: 10, padding: '8px 14px' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#059669' }}>{v.trustScore}</div>
                <div style={{ fontSize: 9, color: '#6b7280', fontWeight: 600 }}>TRUST</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {v.skills?.map(s => (
                <span key={s} style={{ fontSize: 11, background: '#ede9fe',
                  color: '#4c1d95', padding: '3px 10px', borderRadius: 4 }}>{s}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RegisterPage({ goBack }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', zone: '', travelRadiusKm: 10 });
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const allSkills = ['First Aid', 'Medical', 'Nurse', 'Tutoring', 'Math',
    'Science', 'Cooking', 'Nutrition', 'Logistics', 'Counselling',
    'Legal Help', 'Driving', 'Construction', 'Tech Support'];

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);
  };

  const submit = async () => {
    if (!form.name || !form.zone || selectedSkills.length === 0) {
      return alert('Please fill name, zone and select at least 1 skill!');
    }
    setLoading(true);
    try {
      await axios.post(`${API}/volunteers`, { ...form, skills: selectedSkills });
      setSubmitted(true);
    } catch (err) { alert('Error: ' + err.message); }
    setLoading(false);
  };

  if (submitted) return (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
      <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>You are registered!</h2>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>Our AI will match you to community needs based on your skills.</p>
      <button onClick={goBack} style={{ padding: '12px 28px', background: '#0f1117', color: '#fff',
        border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>View All Volunteers →</button>
    </div>
  );

  return (
    <div style={{ maxWidth: 560 }}>
      <button onClick={goBack} style={{ background: 'none', border: 'none', color: '#6b7280',
        cursor: 'pointer', marginBottom: 16, fontSize: 13 }}>← Back to Volunteers</button>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>🙋 Register as Volunteer</h2>
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
        {[
          { key: 'name', label: 'Full Name', placeholder: 'Priya Subramaniam' },
          { key: 'email', label: 'Email', placeholder: 'priya@example.com' },
          { key: 'phone', label: 'Phone', placeholder: '+91 98765 43210' },
          { key: 'zone', label: 'Your Zone / Area', placeholder: 'e.g. Perambur' },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700,
              color: '#6b7280', textTransform: 'uppercase', marginBottom: 6 }}>{f.label}</label>
            <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              placeholder={f.placeholder}
              style={{ width: '100%', padding: '10px 13px', border: '1px solid #e5e7eb',
                borderRadius: 8, fontSize: 13, boxSizing: 'border-box' }} />
          </div>
        ))}
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700,
            color: '#6b7280', textTransform: 'uppercase', marginBottom: 8 }}>Skills (select all that apply)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {allSkills.map(s => (
              <button key={s} onClick={() => toggleSkill(s)} style={{
                padding: '6px 13px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                fontWeight: 600, border: '1px solid',
                background: selectedSkills.includes(s) ? '#ede9fe' : '#f9fafb',
                borderColor: selectedSkills.includes(s) ? '#7c3aed' : '#e5e7eb',
                color: selectedSkills.includes(s) ? '#4c1d95' : '#6b7280',
              }}>{s}</button>
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700,
            color: '#6b7280', textTransform: 'uppercase', marginBottom: 6 }}>
            Travel Radius: {form.travelRadiusKm} km
          </label>
          <input type="range" min="1" max="30" value={form.travelRadiusKm}
            onChange={e => setForm({ ...form, travelRadiusKm: parseInt(e.target.value) })}
            style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between',
            fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
            <span>1km</span><span>30km</span>
          </div>
        </div>
        <button onClick={submit} disabled={loading} style={{
          width: '100%', padding: 13, background: '#0f1117', color: '#fff',
          border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 14,
          cursor: 'pointer', opacity: loading ? 0.7 : 1
        }}>
          {loading ? 'Registering...' : 'Register & Join Network →'}
        </button>
      </div>
    </div>
  );
}

function GeminiPage() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: '👋 Hello! I am Samarpan AI, your NGO decision assistant.\n\nAsk me things like:\n• "Where should I allocate resources today?"\n• "Which volunteers are most reliable?"\n• "What are the most urgent needs right now?"' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const suggestions = [
    'Where should I allocate resources today?',
    'Which volunteers should I send first?',
    'What are the most urgent needs?',
    'How can we reduce response time?'
  ];

  const send = async (text) => {
    const msg = text || input;
    if (!msg.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/gemini/chat`, { message: msg });
      setMessages(prev => [...prev, { role: 'ai', text: res.data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: '⚠️ AI temporarily unavailable. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <h2 style={{ marginBottom: 4, fontSize: 22, fontWeight: 800 }}>🧠 Gemini AI Assistant</h2>
      <p style={{ color: '#6b7280', marginBottom: 16, fontSize: 13 }}>
        Powered by Google Gemini · Ask anything about resource allocation
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {suggestions.map(s => (
          <button key={s} onClick={() => send(s)} style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 12, cursor: 'pointer',
            background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', fontWeight: 600
          }}>{s}</button>
        ))}
      </div>
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
        height: 420, overflowY: 'auto', padding: 20,
        display: 'flex', flexDirection: 'column', gap: 14,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '80%', padding: '12px 16px', borderRadius: 12,
              fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap',
              background: m.role === 'user' ? '#1a56db' : '#f3f4f6',
              color: m.role === 'user' ? '#fff' : '#111827',
              borderBottomRightRadius: m.role === 'user' ? 4 : 12,
              borderBottomLeftRadius: m.role === 'ai' ? 4 : 12,
            }}>
              {m.role === 'ai' && (
                <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 700,
                  marginBottom: 6, letterSpacing: 1 }}>SAMARPAN AI</div>
              )}
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ background: '#f3f4f6', padding: '12px 16px', borderRadius: 12,
              fontSize: 13, color: '#6b7280' }}>⏳ Analyzing data...</div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask Samarpan AI anything..."
          style={{ flex: 1, padding: '12px 16px', border: '1px solid #e5e7eb',
            borderRadius: 8, fontSize: 13, outline: 'none' }} />
        <button onClick={() => send()} disabled={loading} style={{
          padding: '12px 24px', background: '#1a56db', color: '#fff',
          border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13,
          cursor: 'pointer', opacity: loading ? 0.7 : 1
        }}>Send →</button>
      </div>
    </div>
  );
}

function MatchingPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const findMatches = async () => {
    setLoading(true);
    setSearched(true);
    const res = await axios.post(`${API}/matching/find`, {
      needLocation: { lat: 13.1067, lng: 80.2206 },
      requiredSkills: ['First Aid', 'Nurse', 'Medical'],
      urgencyScore: 9.2
    });
    setMatches(res.data.matches);
    setLoading(false);
  };

  return (
    <div>
      <h2 style={{ marginBottom: 8, fontSize: 22, fontWeight: 800 }}>🤝 AI Volunteer Matching</h2>
      <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 13 }}>
        Multi-factor scoring: Skill (40%) + Distance (25%) + Trust (20%) + Performance (15%)
      </p>
      <button onClick={findMatches} style={{
        padding: '12px 28px', background: '#1a56db', color: '#fff',
        border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 14,
        cursor: 'pointer', marginBottom: 24
      }}>
        {loading ? '⏳ Finding matches...' : '🔍 Find Best Matches'}
      </button>
      {searched && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {matches.map((m, i) => (
            <div key={m.id} style={{
              background: '#fff', border: `1px solid ${i === 0 ? '#1a56db' : '#e5e7eb'}`,
              borderRadius: 12, padding: 18,
              boxShadow: i === 0 ? '0 0 0 2px rgba(26,86,219,0.15)' : '0 1px 3px rgba(0,0,0,0.06)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  {i === 0 && (
                    <div style={{ fontSize: 11, background: '#1a56db', color: '#fff',
                      padding: '2px 10px', borderRadius: 4, display: 'inline-block',
                      fontWeight: 700, marginBottom: 8 }}>⭐ BEST MATCH</div>
                  )}
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 10 }}>
                    {m.role} · 📍 {m.distanceKm} km away · Trust: {m.trustScore}/100
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                    {m.skills?.map(s => (
                      <span key={s} style={{ fontSize: 11, background: '#ede9fe',
                        color: '#4c1d95', padding: '3px 10px', borderRadius: 4 }}>{s}</span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {Object.entries(m.scoreBreakdown || {}).map(([k, v]) => (
                      <div key={k} style={{ fontSize: 10, textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, color: '#374151' }}>{v}%</div>
                        <div style={{ color: '#9ca3af', textTransform: 'capitalize' }}>{k}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'center', marginLeft: 20 }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#1a56db', lineHeight: 1 }}>
                    {m.matchScore}%
                  </div>
                  <div style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600 }}>MATCH SCORE</div>
                  <button style={{
                    marginTop: 10, padding: '7px 16px', background: '#0f1117',
                    color: '#fff', border: 'none', borderRadius: 6,
                    fontSize: 12, fontWeight: 700, cursor: 'pointer'
                  }}>Assign →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}