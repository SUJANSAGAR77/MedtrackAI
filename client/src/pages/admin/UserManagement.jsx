import { useState, useEffect } from 'react';
import api from '../../services/api';
import { HiOutlineSearch, HiOutlineBan, HiOutlineCheckCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [page, roleFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const toggleActive = async (userId, isActive) => {
    try {
      const endpoint = isActive ? `/admin/users/${userId}/deactivate` : `/admin/users/${userId}/activate`;
      await api.patch(endpoint);
      toast.success(isActive ? 'User deactivated' : 'User activated');
      fetchUsers();
    } catch (err) { toast.error('Action failed'); }
  };

  const roleColors = {
    patient: 'bg-primary/15 text-primary-300',
    caregiver: 'bg-blue-500/15 text-blue-300',
    doctor: 'bg-purple-500/15 text-purple-300',
    admin: 'bg-amber-500/15 text-amber-300'
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">User Management</h1>
        <p className="text-sm text-text-secondary">{total} total users</p>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 flex-wrap">
        <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" placeholder="Search by name or email..." />
        </form>
        <div className="flex gap-2">
          {['', 'patient', 'caregiver', 'doctor', 'admin'].map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${roleFilter === r ? 'bg-primary/15 text-primary-300 border border-primary/30' : 'text-text-secondary bg-surface-elevated/30'}`}>
              {r || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* User Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-text-muted uppercase tracking-wider px-6 py-4">User</th>
                <th className="text-left text-xs font-medium text-text-muted uppercase tracking-wider px-6 py-4">Role</th>
                <th className="text-left text-xs font-medium text-text-muted uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-medium text-text-muted uppercase tracking-wider px-6 py-4">Joined</th>
                <th className="text-right text-xs font-medium text-text-muted uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-12"><div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" /></td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-12 text-text-muted">No users found</td></tr>
              ) : users.map(u => (
                <tr key={u._id} className="border-b border-border/50 hover:bg-surface-elevated/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white font-semibold text-sm">
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">{u.name}</p>
                        <p className="text-xs text-text-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${roleColors[u.role]}`}>{u.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.isActive ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-muted">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => toggleActive(u._id, u.isActive)}
                      className={`p-2 rounded-lg transition-all ${u.isActive ? 'hover:bg-danger/10 text-text-muted hover:text-danger' : 'hover:bg-success/10 text-text-muted hover:text-success'}`}
                      title={u.isActive ? 'Deactivate' : 'Activate'}>
                      {u.isActive ? <HiOutlineBan className="text-lg" /> : <HiOutlineCheckCircle className="text-lg" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > 15 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border">
            <p className="text-sm text-text-muted">Page {page} of {Math.ceil(total / 15)}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm py-2 px-4 disabled:opacity-30">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 15)} className="btn-secondary text-sm py-2 px-4 disabled:opacity-30">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
