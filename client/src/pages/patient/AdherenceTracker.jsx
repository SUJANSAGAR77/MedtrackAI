import { useState, useEffect } from 'react';
import api from '../../services/api';
import { HiOutlineChartBar, HiOutlineFire, HiOutlineCalendar } from 'react-icons/hi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdherenceTracker() {
  const [monthly, setMonthly] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [mRes, wRes, sRes, scRes] = await Promise.all([
          api.get('/adherence/monthly'),
          api.get('/adherence/weekly'),
          api.get('/adherence/streak'),
          api.get('/adherence/score')
        ]);
        setMonthly(mRes.data.monthly);
        setWeekly(wRes.data.weekly);
        setStreak(sRes.data.streak);
        setScore(scRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  const trendData = weekly.map(d => ({
    name: new Date(d.date).toLocaleDateString([], { weekday: 'short' }),
    adherence: d.adherence
  }));

  // Calendar heatmap
  const getColor = (val) => {
    if (val >= 90) return 'bg-success';
    if (val >= 70) return 'bg-success/60';
    if (val >= 50) return 'bg-warning';
    if (val >= 25) return 'bg-warning/60';
    if (val > 0) return 'bg-danger/60';
    return 'bg-surface-elevated/30';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Adherence Tracker</h1>
        <p className="text-sm text-text-secondary">Your medication compliance over time</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card glass-card-hover p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Overall Score</p>
              <p className="text-3xl font-bold mt-1" style={{ color: score?.riskLevel === 'low' ? '#22C55E' : score?.riskLevel === 'medium' ? '#EAB308' : '#EF4444' }}>
                {Math.round(score?.adherenceScore || 0)}%
              </p>
            </div>
            <HiOutlineChartBar className="text-3xl text-primary-400" />
          </div>
        </div>

        <div className="glass-card glass-card-hover p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Current Streak</p>
              <p className="text-3xl font-bold text-text-primary mt-1">{streak} days</p>
            </div>
            <div className="text-3xl animate-flame">🔥</div>
          </div>
        </div>

        <div className="glass-card glass-card-hover p-6">
          <div>
            <p className="text-sm text-text-secondary">Signals</p>
            <div className="mt-2 space-y-1">
              <p className="text-xs text-text-muted">Missed: <span className="text-danger font-medium">{score?.signals?.totalMissed || 0}</span></p>
              <p className="text-xs text-text-muted">Delayed: <span className="text-warning font-medium">{score?.signals?.totalDelayed || 0}</span></p>
              <p className="text-xs text-text-muted">Consecutive misses: <span className="text-danger font-medium">{score?.signals?.consecutiveMisses || 0}</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Adherence Trend</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
              <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }} />
              <Line type="monotone" dataKey="adherence" stroke="#0D9488" strokeWidth={3} dot={{ fill: '#0D9488', r: 5 }} activeDot={{ r: 7, fill: '#5EEAD4' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Calendar Heatmap */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          <HiOutlineCalendar className="inline mr-2" />Monthly Calendar
        </h3>
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center text-xs text-text-muted font-medium py-1">{d}</div>
          ))}
          {Array.from({ length: 31 }, (_, i) => {
            const day = monthly.find(m => new Date(m.date).getDate() === i + 1);
            const val = day?.adherence ?? -1;
            return (
              <div key={i} className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-all cursor-default ${val >= 0 ? getColor(val) + ' text-white' : 'bg-surface-elevated/20 text-text-muted'}`}
                title={val >= 0 ? `${val}% adherence` : 'No data'}>
                {i + 1}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 justify-center">
          <div className="flex items-center gap-1.5 text-xs text-text-muted"><div className="w-3 h-3 rounded bg-success" /> &gt;90%</div>
          <div className="flex items-center gap-1.5 text-xs text-text-muted"><div className="w-3 h-3 rounded bg-success/60" /> 70-90%</div>
          <div className="flex items-center gap-1.5 text-xs text-text-muted"><div className="w-3 h-3 rounded bg-warning" /> 50-70%</div>
          <div className="flex items-center gap-1.5 text-xs text-text-muted"><div className="w-3 h-3 rounded bg-danger/60" /> &lt;50%</div>
        </div>
      </div>
    </div>
  );
}
