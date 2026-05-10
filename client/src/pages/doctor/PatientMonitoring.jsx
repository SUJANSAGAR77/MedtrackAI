import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineSearch, HiOutlineChartBar, HiOutlineTrendingDown, HiOutlineTrendingUp } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const riskColors = { low: '#22C55E', medium: '#EAB308', high: '#EF4444' };

export default function PatientMonitoring() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const endpoint = user.role === 'caregiver' ? '/caregiver/patients' : '/doctor/patients';
        const res = await api.get(endpoint);
        setPatients(res.data.patients);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = patients.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.riskLevel === filter;
    return matchSearch && matchFilter;
  });

  const riskCounts = {
    high: patients.filter(p => p.riskLevel === 'high').length,
    medium: patients.filter(p => p.riskLevel === 'medium').length,
    low: patients.filter(p => p.riskLevel === 'low').length,
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Patient Monitoring</h1>
        <p className="text-sm text-text-secondary">{user.role === 'caregiver' ? 'Your linked patients' : 'All registered patients'}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: 'High Risk', count: riskCounts.high, color: 'danger', bg: 'bg-danger/10' },
          { label: 'Medium Risk', count: riskCounts.medium, color: 'warning', bg: 'bg-warning/10' },
          { label: 'Low Risk', count: riskCounts.low, color: 'success', bg: 'bg-success/10' },
        ].map((s, i) => (
          <div key={i} className="glass-card glass-card-hover p-5">
            <p className="text-sm text-text-secondary">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 text-${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" placeholder="Search patients..." />
        </div>
        <div className="flex gap-2">
          {['all', 'high', 'medium', 'low'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${filter === f ? 'bg-primary/15 text-primary-300 border border-primary/30' : 'text-text-secondary bg-surface-elevated/30 hover:text-text-primary'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Patient List */}
      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center"><p className="text-text-muted">No patients found</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p, i) => (
            <div key={p._id} className="glass-card glass-card-hover p-5 cursor-pointer" onClick={() => setSelected(selected === p._id ? null : p._id)}>
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold" style={{ background: riskColors[p.riskLevel] }}>
                  {p.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-primary">{p.name}</p>
                  <p className="text-sm text-text-muted">{p.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold" style={{ color: riskColors[p.riskLevel] }}>{Math.round(p.adherenceScore)}%</p>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize badge-${p.riskLevel} ${p.riskLevel === 'high' ? 'pulse-danger' : ''}`}>
                    {p.riskLevel} risk
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {p.trend === 'improving' ? <HiOutlineTrendingUp className="text-success" /> : p.trend === 'declining' ? <HiOutlineTrendingDown className="text-danger" /> : <HiOutlineChartBar className="text-text-muted" />}
                  <span className={p.trend === 'improving' ? 'text-success' : p.trend === 'declining' ? 'text-danger' : 'text-text-muted'} style={{ fontSize: '0.75rem' }}>
                    {p.trend}
                  </span>
                </div>
              </div>

              {/* Expanded details */}
              {selected === p._id && (
                <div className="mt-4 pt-4 border-t border-border animate-fade-in">
                  <div className="grid grid-cols-4 gap-3 text-center">
                    <div><p className="text-xs text-text-muted">Taken</p><p className="text-lg font-bold text-success">{p.signals?.totalTaken || 0}</p></div>
                    <div><p className="text-xs text-text-muted">Missed</p><p className="text-lg font-bold text-danger">{p.signals?.totalMissed || 0}</p></div>
                    <div><p className="text-xs text-text-muted">Delayed</p><p className="text-lg font-bold text-warning">{p.signals?.totalDelayed || 0}</p></div>
                    <div><p className="text-xs text-text-muted">Consecutive Misses</p><p className="text-lg font-bold text-text-primary">{p.signals?.consecutiveMisses || 0}</p></div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
