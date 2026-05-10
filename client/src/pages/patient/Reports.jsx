import { useState, useEffect } from 'react';
import api from '../../services/api';
import { HiOutlineDocumentReport, HiOutlineDownload } from 'react-icons/hi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function Reports() {
  const [weekly, setWeekly] = useState([]);
  const [score, setScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [wRes, scRes, hRes] = await Promise.all([
          api.get('/adherence/weekly'),
          api.get('/adherence/score'),
          api.get('/risk/history')
        ]);
        setWeekly(wRes.data.weekly);
        setScore(scRes.data);
        setHistory(hRes.data.history || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  const trendData = weekly.map(d => ({
    date: new Date(d.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    adherence: d.adherence,
    taken: d.taken,
    missed: d.missed
  }));

  const riskHistory = history.slice(0, 14).reverse().map(h => ({
    date: new Date(h.calculatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    score: h.adherenceScore
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Reports</h1>
          <p className="text-sm text-text-secondary">Your health compliance analytics</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Adherence', value: `${Math.round(score?.adherenceScore || 0)}%`, color: 'text-primary-300' },
          { label: 'Total Taken', value: score?.signals?.totalTaken || 0, color: 'text-success' },
          { label: 'Total Missed', value: score?.signals?.totalMissed || 0, color: 'text-danger' },
          { label: 'Total Delayed', value: score?.signals?.totalDelayed || 0, color: 'text-warning' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-5 text-center">
            <p className="text-xs text-text-muted uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Adherence Trend */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Weekly Adherence Trend</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorAdherence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
              <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }} />
              <Area type="monotone" dataKey="adherence" stroke="#0D9488" strokeWidth={2} fill="url(#colorAdherence)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Score History */}
      {riskHistory.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Risk Score History</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={riskHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }} />
                <Line type="monotone" dataKey="score" stroke="#5EEAD4" strokeWidth={2} dot={{ fill: '#5EEAD4', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Signals Detail */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Risk Signals</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-surface-elevated/30">
            <p className="text-sm text-text-secondary mb-1">Delayed Dose Frequency</p>
            <p className="text-xl font-bold text-warning">{score?.signals?.delayedDoseFrequency || 0}%</p>
            <p className="text-xs text-text-muted mt-1">of doses are taken late (&gt;30 min)</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated/30">
            <p className="text-sm text-text-secondary mb-1">Max Consecutive Misses</p>
            <p className="text-xl font-bold text-danger">{score?.signals?.consecutiveMisses || 0}</p>
            <p className="text-xs text-text-muted mt-1">3+ triggers a score penalty</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated/30">
            <p className="text-sm text-text-secondary mb-1">Time-of-Day Pattern</p>
            <p className="text-xl font-bold text-text-primary capitalize">{score?.signals?.timeOfDayPattern || 'None detected'}</p>
            <p className="text-xs text-text-muted mt-1">consistent miss window</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated/30">
            <p className="text-sm text-text-secondary mb-1">Trend Direction</p>
            <p className={`text-xl font-bold capitalize ${score?.trend === 'improving' ? 'text-success' : score?.trend === 'declining' ? 'text-danger' : 'text-text-primary'}`}>
              {score?.trend || 'Stable'}
            </p>
            <p className="text-xs text-text-muted mt-1">compared to previous 2 weeks</p>
          </div>
        </div>
      </div>
    </div>
  );
}
