import { useState, useEffect } from 'react';
import api from '../../services/api';
import { HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineClock } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function ReminderSchedule() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDaily = async () => {
    try {
      const res = await api.get('/adherence/daily');
      setLogs(res.data.daily.logs || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDaily(); }, []);

  const handleStatus = async (log, status) => {
    try {
      const now = new Date();
      const scheduled = new Date(log.scheduledTime);
      const delayMs = now - scheduled;
      const isDelayed = status === 'taken' && delayMs > 30 * 60 * 1000;
      const finalStatus = isDelayed ? 'delayed' : status;

      await api.post('/adherence/log', {
        medicineId: log.medicineId?._id || log.medicineId,
        scheduledTime: log.scheduledTime,
        status: finalStatus,
        takenTime: status === 'taken' || status === 'delayed' ? now.toISOString() : null
      });
      toast.success(`Dose marked as ${finalStatus}`);
      fetchDaily();
    } catch (err) {
      toast.error('Failed to update dose');
    }
  };

  const sortedLogs = [...logs].sort((a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime));

  const statusStyles = {
    taken: { bg: 'bg-success/10', border: 'border-success/30', icon: HiOutlineCheckCircle, color: 'text-success', label: 'Taken' },
    missed: { bg: 'bg-danger/10', border: 'border-danger/30', icon: HiOutlineXCircle, color: 'text-danger', label: 'Missed' },
    delayed: { bg: 'bg-warning/10', border: 'border-warning/30', icon: HiOutlineClock, color: 'text-warning', label: 'Delayed' },
    pending: { bg: 'bg-surface-elevated/30', border: 'border-border', icon: HiOutlineClock, color: 'text-text-muted', label: 'Pending' }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Today's Schedule</h1>
        <p className="text-sm text-text-secondary">Mark your doses as you take them</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
      ) : sortedLogs.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <HiOutlineClock className="text-5xl text-text-muted mx-auto mb-3" />
          <p className="text-text-muted">No doses scheduled for today</p>
          <p className="text-xs text-text-muted mt-1">Add medicines to see your schedule here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedLogs.map((log, i) => {
            const s = statusStyles[log.status];
            const Icon = s.icon;
            const time = new Date(log.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const isPast = new Date(log.scheduledTime) < new Date();

            return (
              <div key={i} className={`glass-card p-5 border ${s.border} animate-fade-in`} style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`text-2xl ${s.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-text-primary">{log.medicineId?.medicineName || 'Medicine'}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${s.bg} ${s.color}`}>{s.label}</span>
                    </div>
                    <p className="text-sm text-text-muted">{log.medicineId?.dosage} · Scheduled at {time}</p>
                  </div>

                  {log.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => handleStatus(log, 'taken')}
                        className="px-4 py-2 rounded-xl bg-success/15 text-success text-sm font-medium hover:bg-success/25 transition-all border border-success/20">
                        ✓ Taken
                      </button>
                      <button onClick={() => handleStatus(log, 'missed')}
                        className="px-4 py-2 rounded-xl bg-danger/15 text-danger text-sm font-medium hover:bg-danger/25 transition-all border border-danger/20">
                        ✗ Missed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
