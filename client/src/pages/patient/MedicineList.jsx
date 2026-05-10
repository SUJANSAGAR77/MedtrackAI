import { useState, useEffect } from 'react';
import api from '../../services/api';
import { RiMedicineBottleLine } from 'react-icons/ri';
import { HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineClock, HiOutlineTrash } from 'react-icons/hi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function MedicineList() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  const fetchMedicines = async () => {
    try {
      const endpoint = tab === 'active' ? '/medicines' : '/medicines/archived';
      const res = await api.get(endpoint);
      setMedicines(res.data.medicines);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { setLoading(true); fetchMedicines(); }, [tab]);

  const handleArchive = async (id) => {
    try {
      await api.patch(`/medicines/${id}/archive`);
      toast.success('Medicine archived');
      fetchMedicines();
    } catch (err) { toast.error('Failed to archive'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this medicine permanently?')) return;
    try {
      await api.delete(`/medicines/${id}`);
      toast.success('Medicine deleted');
      fetchMedicines();
    } catch (err) { toast.error('Failed to delete'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Medicines</h1>
          <p className="text-sm text-text-secondary">Manage your medication list</p>
        </div>
        <Link to="/medicines/add" className="btn-primary text-sm py-2.5 px-5">+ Add Medicine</Link>
      </div>

      <div className="flex gap-2 mb-6">
        {['active', 'archived'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${tab === t ? 'bg-primary/15 text-primary-300 border border-primary/30' : 'text-text-secondary hover:text-text-primary bg-surface-elevated/30'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
      ) : medicines.length === 0 ? (
        <div className="text-center py-20 glass-card">
          <RiMedicineBottleLine className="text-5xl text-text-muted mx-auto mb-3" />
          <p className="text-text-muted">No {tab} medicines</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {medicines.map(med => (
            <div key={med._id} className="glass-card glass-card-hover p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center"><RiMedicineBottleLine className="text-primary-300 text-xl" /></div>
                  <div>
                    <p className="font-semibold text-text-primary">{med.medicineName}</p>
                    <p className="text-sm text-text-muted">{med.dosage} · {med.frequency}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {tab === 'active' && (
                    <button onClick={() => handleArchive(med._id)} className="p-2 rounded-lg hover:bg-warning/10 text-text-muted hover:text-warning transition-all" title="Archive">
                      <HiOutlineClock className="text-lg" />
                    </button>
                  )}
                  <button onClick={() => handleDelete(med._id)} className="p-2 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-all" title="Delete">
                    <HiOutlineTrash className="text-lg" />
                  </button>
                </div>
              </div>
              {med.reminderTimes?.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {med.reminderTimes.map((t, j) => (
                    <span key={j} className="text-xs px-2.5 py-1 rounded-full bg-surface-elevated text-text-secondary">⏰ {t}</span>
                  ))}
                </div>
              )}
              {med.prescriptionNotes && <p className="text-xs text-text-muted mt-2 italic">{med.prescriptionNotes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
