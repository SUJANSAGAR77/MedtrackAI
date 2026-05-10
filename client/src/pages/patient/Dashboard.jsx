import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineClock, HiOutlineChartBar, HiOutlinePlusCircle, HiOutlineFire, HiOutlineTrendingUp, HiOutlineTrendingDown } from 'react-icons/hi';
import { RiMedicineBottleLine } from 'react-icons/ri';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const riskColors = { low: '#22C55E', medium: '#EAB308', high: '#EF4444' };
const statusIcons = { taken: HiOutlineCheckCircle, missed: HiOutlineXCircle, delayed: HiOutlineClock, pending: HiOutlineClock };
const statusColors = { taken: 'text-success', missed: 'text-danger', delayed: 'text-warning', pending: 'text-text-muted' };

export default function PatientDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [scoreData, setScoreData] = useState(null);
  const [daily, setDaily] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [streak, setStreak] = useState(0);
  const [medicines, setMedicines] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [scoreRes, dailyRes, weeklyRes, streakRes, medRes] = await Promise.all([
          api.get('/adherence/score'),
          api.get('/adherence/daily'),
          api.get('/adherence/weekly'),
          api.get('/adherence/streak'),
          api.get('/medicines')
        ]);
        setScoreData(scoreRes.data);
        setDaily(dailyRes.data.daily);
        setWeekly(weeklyRes.data.weekly);
        setStreak(streakRes.data.streak);
        setMedicines(medRes.data.medicines);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="w-10 h-10 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );

  const score = scoreData?.adherenceScore || 0;
  const risk = scoreData?.riskLevel || 'low';
  const trend = scoreData?.trend || 'stable';
  const circumference = 2 * Math.PI * 56;
  const dashOffset = circumference - (score / 100) * circumference;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const chartData = weekly.map(d => ({
    name: dayNames[new Date(d.date).getDay()],
    adherence: d.adherence,
    taken: d.taken,
    missed: d.missed
  }));

  const pieData = daily ? [
    { name: 'Taken', value: daily.taken, color: '#22C55E' },
    { name: 'Missed', value: daily.missed, color: '#EF4444' },
    { name: 'Delayed', value: daily.delayed, color: '#EAB308' },
    { name: 'Pending', value: daily.pending, color: '#64748B' }
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Adherence Score */}
        <div className="glass-card glass-card-hover p-6 col-span-1 md:col-span-2 lg:col-span-1 flex items-center gap-5">
          <div className="relative w-28 h-28 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(51,65,85,0.4)" strokeWidth="8" />
              <circle cx="60" cy="60" r="56" fill="none" stroke={riskColors[risk]} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset} style={{ transition: 'stroke-dashoffset 1.5s ease-out' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold" style={{ color: riskColors[risk] }}>{Math.round(score)}%</span>
              <span className="text-[10px] text-text-muted uppercase">Adherence</span>
            </div>
          </div>
          <div>
            <h3 className="text-sm text-text-secondary font-medium">Risk Level</h3>
            <span className={`inline-flex items-center gap-1.5 mt-1 px-3 py-1 rounded-full text-sm font-semibold capitalize badge-${risk} ${risk === 'high' ? 'pulse-danger' : risk === 'medium' ? 'pulse-warning' : ''}`}>
              {risk}
            </span>
            <div className="flex items-center gap-1 mt-2 text-xs">
              {trend === 'improving' ? <HiOutlineTrendingUp className="text-success" /> : trend === 'declining' ? <HiOutlineTrendingDown className="text-danger" /> : <HiOutlineChartBar className="text-text-muted" />}
              <span className={trend === 'improving' ? 'text-success' : trend === 'declining' ? 'text-danger' : 'text-text-muted'}>
                {trend.charAt(0).toUpperCase() + trend.slice(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Streak */}
        <div className="glass-card glass-card-hover p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Current Streak</p>
              <p className="text-3xl font-bold text-text-primary mt-1 animate-count">{streak}</p>
              <p className="text-xs text-text-muted mt-1">consecutive days</p>
            </div>
            <div className="text-4xl animate-flame">🔥</div>
          </div>
        </div>

        {/* Today's Progress */}
        <div className="glass-card glass-card-hover p-6">
          <p className="text-sm text-text-secondary mb-3">Today's Doses</p>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-success">{daily?.taken || 0}</p>
              <p className="text-[10px] text-text-muted">Taken</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-2xl font-bold text-danger">{daily?.missed || 0}</p>
              <p className="text-[10px] text-text-muted">Missed</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-2xl font-bold text-text-muted">{daily?.pending || 0}</p>
              <p className="text-[10px] text-text-muted">Pending</p>
            </div>
          </div>
        </div>

        {/* Medicines */}
        <div className="glass-card glass-card-hover p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Active Medicines</p>
              <p className="text-3xl font-bold text-text-primary mt-1">{medicines.length}</p>
            </div>
            <Link to="/medicines/add" className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center text-primary-300 hover:bg-primary/25 transition-all">
              <HiOutlinePlusCircle className="text-xl" />
            </Link>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Weekly Adherence</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }}
                  labelStyle={{ color: '#94A3B8' }}
                />
                <Bar dataKey="adherence" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today Pie */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Today's Breakdown</h3>
          {pieData.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-text-muted text-sm">No doses scheduled today</div>
          )}
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-text-secondary">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text-primary">Today's Schedule</h3>
          <Link to="/schedule" className="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors">View All →</Link>
        </div>
        {daily?.logs?.length > 0 ? (
          <div className="space-y-3">
            {daily.logs.slice(0, 5).map((log, i) => {
              const Icon = statusIcons[log.status];
              const time = new Date(log.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              return (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-surface-elevated/30 hover:bg-surface-elevated/50 transition-all" style={{ animationDelay: `${i * 0.1}s` }}>
                  <Icon className={`text-xl ${statusColors[log.status]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary">{log.medicineId?.medicineName || 'Medicine'}</p>
                    <p className="text-xs text-text-muted">{log.medicineId?.dosage}</p>
                  </div>
                  <span className="text-sm text-text-secondary">{time}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize badge-${log.status === 'taken' ? 'low' : log.status === 'missed' ? 'high' : 'medium'}`}>
                    {log.status}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-text-muted text-sm py-4 text-center">No doses scheduled for today</p>
        )}
      </div>

      {/* Active Medicines */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text-primary">Active Medicines</h3>
          <Link to="/medicines/add" className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
            <HiOutlinePlusCircle /> Add
          </Link>
        </div>
        {medicines.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {medicines.map((med, i) => (
              <div key={med._id} className="p-4 rounded-xl bg-surface-elevated/30 border border-border/50 hover:border-primary/30 transition-all animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
                    <RiMedicineBottleLine className="text-primary-300" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{med.medicineName}</p>
                    <p className="text-xs text-text-muted">{med.dosage} · {med.frequency}</p>
                  </div>
                </div>
                {med.reminderTimes?.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {med.reminderTimes.map((t, j) => (
                      <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-surface-elevated text-text-secondary">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <RiMedicineBottleLine className="text-4xl text-text-muted mx-auto mb-2" />
            <p className="text-text-muted text-sm">No medicines added yet</p>
            <Link to="/medicines/add" className="text-primary-400 text-sm font-medium hover:text-primary-300">Add your first medicine →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
