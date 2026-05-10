import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineHome, HiOutlinePlusCircle, HiOutlineClock, HiOutlineChartBar, HiOutlineDocumentReport, HiOutlineUsers, HiOutlineShieldExclamation, HiOutlineCog, HiOutlineLogout, HiOutlineUserGroup, HiOutlineX } from 'react-icons/hi';
import { RiMedicineBottleLine } from 'react-icons/ri';

const navItems = {
  patient: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/medicines', icon: RiMedicineBottleLine, label: 'Medicines' },
    { to: '/medicines/add', icon: HiOutlinePlusCircle, label: 'Add Medicine' },
    { to: '/schedule', icon: HiOutlineClock, label: 'Schedule' },
    { to: '/adherence', icon: HiOutlineChartBar, label: 'Adherence' },
    { to: '/reports', icon: HiOutlineDocumentReport, label: 'Reports' },
  ],
  caregiver: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/patients', icon: HiOutlineUsers, label: 'My Patients' },
    { to: '/alerts', icon: HiOutlineShieldExclamation, label: 'Risk Alerts' },
  ],
  doctor: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/patients', icon: HiOutlineUsers, label: 'Patients' },
    { to: '/alerts', icon: HiOutlineShieldExclamation, label: 'Risk Alerts' },
  ],
  admin: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Analytics' },
    { to: '/users', icon: HiOutlineUserGroup, label: 'Users' },
    { to: '/alerts', icon: HiOutlineShieldExclamation, label: 'Risk Overview' },
  ]
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = navItems[user?.role] || navItems.patient;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleColors = {
    patient: 'bg-primary/20 text-primary-300',
    caregiver: 'bg-blue-500/20 text-blue-300',
    doctor: 'bg-purple-500/20 text-purple-300',
    admin: 'bg-amber-500/20 text-amber-300'
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-surface/95 backdrop-blur-xl border-r border-border z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo + Close Button */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <RiMedicineBottleLine className="text-white text-xl" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-text-primary">MediTrack</h1>
                  <span className="text-xs text-primary-400 font-medium">AI Health Monitor</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-surface-elevated text-text-muted hover:text-text-primary transition-colors"
                title="Close sidebar"
              >
                <HiOutlineX className="text-lg" />
              </button>
            </div>
          </div>

          {/* User info */}
          <div className="px-4 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white font-semibold text-sm">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">{user?.name}</p>
                <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleColors[user?.role] || ''}`}>
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
            {items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary/15 text-primary-300 border border-primary/20'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated/50'
                  }`
                }
              >
                <item.icon className="text-lg flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Bottom */}
          <div className="p-3 border-t border-border space-y-1">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-danger hover:bg-danger/10 transition-all w-full"
            >
              <HiOutlineLogout className="text-lg" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
