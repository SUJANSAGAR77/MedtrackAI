import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { RiMedicineBottleLine } from 'react-icons/ri';
import { HiOutlinePlusCircle, HiOutlineCalendar, HiOutlineClock } from 'react-icons/hi';
import toast from 'react-hot-toast';

const frequencies = [
  { value: 'once', label: 'Once daily', times: 1 },
  { value: 'twice', label: 'Twice daily', times: 2 },
  { value: 'thrice', label: 'Three times daily', times: 3 },
];

export default function AddMedicine() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    medicineName: '', dosage: '', frequency: 'once',
    startDate: new Date().toISOString().split('T')[0], endDate: '',
    prescriptionNotes: '', reminderTimes: ['08:00']
  });

  const handleFrequencyChange = (freq) => {
    const defaultTimes = { once: ['08:00'], twice: ['08:00', '20:00'], thrice: ['08:00', '14:00', '20:00'] };
    setForm({ ...form, frequency: freq, reminderTimes: defaultTimes[freq] });
  };

  const handleTimeChange = (index, value) => {
    const times = [...form.reminderTimes];
    times[index] = value;
    setForm({ ...form, reminderTimes: times });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/medicines', form);
      toast.success('Medicine added successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add medicine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
          <HiOutlinePlusCircle className="text-white text-2xl" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Add Medicine</h1>
          <p className="text-sm text-text-secondary">Set up your medication schedule</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
        {/* Medicine Name & Dosage */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Medicine Name *</label>
            <div className="relative">
              <RiMedicineBottleLine className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input value={form.medicineName} onChange={e => setForm({ ...form, medicineName: e.target.value })} className="input-field pl-10" placeholder="e.g. Metformin" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Dosage *</label>
            <input value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} className="input-field" placeholder="e.g. 500mg" required />
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-3">Frequency *</label>
          <div className="grid grid-cols-3 gap-3">
            {frequencies.map(f => (
              <button key={f.value} type="button" onClick={() => handleFrequencyChange(f.value)}
                className={`p-4 rounded-xl text-center transition-all border ${form.frequency === f.value ? 'bg-primary/15 border-primary/40 text-primary-300' : 'bg-surface-elevated/30 border-border text-text-secondary hover:border-border-light'}`}>
                <p className="text-lg font-bold">{f.times}×</p>
                <p className="text-xs mt-1">{f.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Reminder Times */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-3">
            <HiOutlineClock className="inline mr-1" /> Reminder Times
          </label>
          <div className="grid grid-cols-3 gap-3">
            {form.reminderTimes.map((time, i) => (
              <div key={i}>
                <label className="text-xs text-text-muted mb-1 block">Dose {i + 1}</label>
                <input type="time" value={time} onChange={e => handleTimeChange(i, e.target.value)} className="input-field text-sm" />
              </div>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              <HiOutlineCalendar className="inline mr-1" /> Start Date *
            </label>
            <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">End Date (optional)</label>
            <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="input-field" />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Prescription Notes</label>
          <textarea value={form.prescriptionNotes} onChange={e => setForm({ ...form, prescriptionNotes: e.target.value })}
            className="input-field h-24 resize-none" placeholder="Any special instructions..." maxLength={500} />
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><HiOutlinePlusCircle /> Add Medicine</>}
          </button>
        </div>
      </form>
    </div>
  );
}
