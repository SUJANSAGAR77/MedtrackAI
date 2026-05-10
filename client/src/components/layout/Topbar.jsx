import { HiOutlineMenuAlt2, HiOutlineBell } from 'react-icons/hi';
import { useAuth } from '../../contexts/AuthContext';

export default function Topbar({ onMenuClick, sidebarOpen }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-bg-primary/80 backdrop-blur-xl border-b border-border">
      <div className="flex items-center justify-between px-4 lg:px-8 h-16">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary transition-colors"
            title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            <HiOutlineMenuAlt2 className="text-xl" />
          </button>
          <div>
            <h2 className="text-sm font-medium text-text-secondary">Welcome back,</h2>
            <p className="text-base font-semibold text-text-primary">{user?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="relative p-2.5 rounded-xl bg-surface hover:bg-surface-elevated border border-border transition-all">
            <HiOutlineBell className="text-lg text-text-secondary" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger rounded-full text-[10px] text-white flex items-center justify-center font-bold">3</span>
          </button>
          <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white font-semibold text-sm cursor-pointer">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
