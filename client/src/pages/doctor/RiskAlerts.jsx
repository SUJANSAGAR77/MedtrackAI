import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineShieldExclamation, HiOutlineTrendingDown } from 'react-icons/hi';

export default function RiskAlerts() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const endpoint = user.role === 'admin' ? '/doctor/high-risk' : '/doctor/high-risk';
        const res = await api.get(endpoint);
        setPatients(res.data.patients);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-danger/15 flex items-center justify-center">
          <HiOutlineShieldExclamation className="text-danger text-2xl" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Risk Alerts</h1>
          <p className="text-sm text-text-secondary">{patients.length} patients need attention</p>
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <HiOutlineShieldExclamation className="text-5xl text-success mx-auto mb-3" />
          <p className="text-text-primary font-medium">All Clear!</p>
          <p className="text-sm text-text-muted mt-1">No high-risk patients at this time</p>
        </div>
      ) : (
        <div className="space-y-4">
          {patients.map((p, i) => (
            <div key={p._id} className={`glass-card p-5 border-l-4 ${p.riskLevel === 'high' ? 'border-l-danger' : 'border-l-warning'} animate-fade-in`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${p.riskLevel === 'high' ? 'bg-danger' : 'bg-warning'}`}>
                    {p.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary text-lg">{p.name}</p>
                    <p className="text-sm text-text-muted">{p.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${p.riskLevel === 'high' ? 'text-danger' : 'text-warning'}`}>
                    {Math.round(p.adherenceScore)}%
                  </p>
                  <span className={`badge-${p.riskLevel} text-xs px-3 py-1 rounded-full font-semibold capitalize inline-block mt-1 ${p.riskLevel === 'high' ? 'pulse-danger' : 'pulse-warning'}`}>
                    {p.riskLevel} risk
                  </span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-3 text-center bg-surface-elevated/20 rounded-xl p-3">
                <div><p className="text-xs text-text-muted">Taken</p><p className="font-bold text-success">{p.signals?.totalTaken || 0}</p></div>
                <div><p className="text-xs text-text-muted">Missed</p><p className="font-bold text-danger">{p.signals?.totalMissed || 0}</p></div>
                <div><p className="text-xs text-text-muted">Delayed</p><p className="font-bold text-warning">{p.signals?.totalDelayed || 0}</p></div>
                <div><p className="text-xs text-text-muted">Consec. Misses</p><p className="font-bold text-text-primary">{p.signals?.consecutiveMisses || 0}</p></div>
              </div>
              {p.signals?.timeOfDayPattern && (
                <p className="text-xs text-text-muted mt-2">⚠️ Consistent misses in the <span className="text-warning font-medium">{p.signals.timeOfDayPattern}</span></p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
