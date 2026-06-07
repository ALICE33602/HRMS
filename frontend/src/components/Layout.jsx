import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, Briefcase, FileText, LogOut, Building, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Footer from './Footer';
import ThemeSwitcher from './ThemeSwitcher';
import ScrollToTop from './ScrollToTop';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const doLogout = async () => { await logout(); toast.success('Logged out'); nav('/login'); };

  const isAdmin = user?.role === 'Admin';
  const displayName = user?.email?.split('@')[0] || 'User';

  const link = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all text-sm ${
      isActive ? 'bg-white text-[var(--primary)] font-semibold' : 'text-white/80 hover:bg-white/10'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-[var(--primary)] px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <Building className="text-white" size={24}/>
          <div>
            <div className="font-bold leading-tight text-white">DAB HRMS</div>
            <div className="text-[10px] text-white/50 leading-tight">Enterprise LTD</div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <NavLink to="/dashboard" className={link}><LayoutDashboard size={16}/> Dashboard</NavLink>
          {isAdmin && <NavLink to="/employees" className={link}><Users size={16}/> Employees</NavLink>}
          <NavLink to="/departments" className={link}><Building2 size={16}/> Departments</NavLink>
          <NavLink to="/positions" className={link}><Briefcase size={16}/> Positions</NavLink>
          <NavLink to="/report" className={link}><FileText size={16}/> Reports</NavLink>
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <span className="text-sm text-white/70 flex items-center gap-1"><UserCircle size={14}/> {displayName} <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded">{user?.role}</span></span>
          <button onClick={doLogout} className="btn btn-outline !border-white/40 !text-white !py-1 !px-3 text-sm hover:!bg-white/10"><LogOut size={14}/> Logout</button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex flex-col p-4 gap-4 bg-[var(--bg)]">
        <main className="flex-1"><Outlet /></main>
        <Footer />
      </div>
      <ScrollToTop />
    </div>
  );
}
