import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { RiMedicineBottleLine } from 'react-icons/ri';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlinePhone } from 'react-icons/hi';
import toast from 'react-hot-toast';

const roles = [
  { value: 'patient', label: 'Patient', desc: 'Track your medications', icon: '💊' },
  { value: 'caregiver', label: 'Caregiver', desc: 'Monitor loved ones', icon: '🤝' },
  { value: 'doctor', label: 'Doctor', desc: 'Manage patients', icon: '🩺' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', phone: '' });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center animated-gradient p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <RiMedicineBottleLine className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-bold text-text-primary">Create Account</h1>
          <p className="text-text-secondary mt-2">Join MediTrack AI for smarter health monitoring</p>
        </div>

        <div className="glass-card p-8">
          {/* Role selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-secondary mb-3">I am a...</label>
            <div className="grid grid-cols-3 gap-3">
              {roles.map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={`p-3 rounded-xl text-center transition-all border ${
                    form.role === r.value
                      ? 'bg-primary/15 border-primary/40 text-primary-300'
                      : 'bg-surface-elevated/30 border-border hover:border-border-light text-text-secondary'
                  }`}
                >
                  <span className="text-2xl">{r.icon}</span>
                  <p className="text-xs font-medium mt-1">{r.label}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Full Name</label>
                <div className="relative">
                  <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input name="name" value={form.name} onChange={handleChange} className="input-field pl-10 text-sm" placeholder="John Doe" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Phone</label>
                <div className="relative">
                  <HiOutlinePhone className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input name="phone" value={form.phone} onChange={handleChange} className="input-field pl-10 text-sm" placeholder="+91-XXXXXXXXXX" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Email Address</label>
              <div className="relative">
                <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field pl-10 text-sm" placeholder="you@example.com" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Password</label>
              <div className="relative">
                <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input name="password" type="password" value={form.password} onChange={handleChange} className="input-field pl-10 text-sm" placeholder="Min. 6 characters" required minLength={6} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-text-secondary mt-6 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
