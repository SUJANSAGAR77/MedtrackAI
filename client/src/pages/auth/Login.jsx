import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { RiMedicineBottleLine } from 'react-icons/ri';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen flex animated-gradient">
      {/* Left Panel - Hero */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/50 to-bg-primary/80" />
        <div className="relative z-10 text-center max-w-md">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-lg shadow-primary/30">
            <RiMedicineBottleLine className="text-white text-4xl" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">MediTrack AI</h1>
          <p className="text-lg text-primary-200 mb-8">Intelligent Medicine Adherence Prediction & Patient Compliance System</p>
          <div className="grid grid-cols-3 gap-4 mt-10">
            {[
              { value: '99.5%', label: 'Uptime' },
              { value: '10K+', label: 'Patients' },
              { value: '95%', label: 'Accuracy' },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-4 text-center">
                <p className="text-2xl font-bold text-primary-300">{stat.value}</p>
                <p className="text-xs text-text-secondary mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
              <RiMedicineBottleLine className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary">MediTrack AI</h1>
              <p className="text-xs text-primary-400">Health Monitor</p>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-text-primary mb-2">Welcome Back</h2>
          <p className="text-text-secondary mb-8">Sign in to continue monitoring your health</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Email Address</label>
              <div className="relative">
                <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-11"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Password</label>
              <div className="relative">
                <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-11 pr-11"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                >
                  {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="text-center text-text-secondary mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
              Create Account
            </Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-8 glass-card p-4">
            <p className="text-xs text-text-muted mb-3 font-medium uppercase tracking-wider">Demo Accounts</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { role: 'Patient', email: 'patient@demo.com' },
                { role: 'Doctor', email: 'doctor@demo.com' },
                { role: 'Caregiver', email: 'caregiver@demo.com' },
                { role: 'Admin', email: 'admin@demo.com' },
              ].map(({ role, email: demoEmail }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => { setEmail(demoEmail); setPassword('password123'); }}
                  className="text-left px-3 py-2 rounded-lg bg-surface-elevated/50 hover:bg-surface-elevated text-text-secondary hover:text-text-primary transition-all"
                >
                  <span className="font-medium text-primary-400">{role}</span>
                  <br />
                  <span className="text-text-muted">{demoEmail}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
