import { useState, useEffect } from 'react';
import api from '../../services/api';
import { HiOutlineUsers, HiOutlineShieldExclamation, HiOutlineChartBar, HiOutlineHeart } from 'react-icons/hi';
import { RiMedicineBottleLine } from 'react-icons/ri';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data.stats);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  const roleData = (stats?.byRole || []).map(r => ({
    name: r._id.charAt(0).toUpperCase() + r._id.slice(1),
    value: r.count
  }));

  const roleColors = ['#0D9488', '#8B5CF6', '#3B82F6', '#F59E0B'];

  const kpiCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: HiOutlineUsers, color: 'text-primary-300', bg: 'bg-primary/15' },
    { label: 'Active Medicines', value: stats?.totalMedicines || 0, icon: RiMedicineBottleLine, color: 'text-blue-400', bg: 'bg-blue-500/15' },
    { label: 'High Risk Patients', value: stats?.highRiskCount || 0, icon: HiOutlineShieldExclamation, color: 'text-danger', bg: 'bg-danger/15' },
    { label: 'Avg Adherence', value: `${stats?.avgAdherence || 0}%`, icon: HiOutlineHeart, color: 'text-success', bg: 'bg-success/15' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Admin Analytics</h1>
        <p className="text-sm text-text-secondary">Platform overview and health metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, i) => (
          <div key={i} className="glass-card glass-card-hover p-6 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">{kpi.label}</p>
                <p className={`text-3xl font-bold mt-1 ${kpi.color} animate-count`}>{kpi.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                <kpi.icon className={`text-2xl ${kpi.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Users by Role */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Users by Role</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={roleData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3} label={({ name, value }) => `${name}: ${value}`}>
                  {roleData.map((_, i) => <Cell key={i} fill={roleColors[i % roleColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Role Distribution Bar */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Role Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {roleData.map((_, i) => <Cell key={i} fill={roleColors[i % roleColors.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Platform Health</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="p-4 rounded-xl bg-surface-elevated/30 text-center">
            <p className="text-xs text-text-muted">Total Dose Logs</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{stats?.totalLogs || 0}</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated/30 text-center">
            <p className="text-xs text-text-muted">Active Medicines</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{stats?.totalMedicines || 0}</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated/30 text-center">
            <p className="text-xs text-text-muted">Avg Adherence</p>
            <p className="text-2xl font-bold text-success mt-1">{stats?.avgAdherence || 0}%</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated/30 text-center">
            <p className="text-xs text-text-muted">High Risk Count</p>
            <p className="text-2xl font-bold text-danger mt-1">{stats?.highRiskCount || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
