import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Users, Building2, Briefcase, UserMinus, UserCircle } from 'lucide-react';

const Card = ({ icon: Icon, label, value, color, bgColor, to }) => {
  const nav = useNavigate();
  return (
    <div onClick={() => nav(to)}
      className="flex flex-col bg-[var(--surface)] rounded-xl shadow-sm border border-[#e2e8f0] p-5 hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${bgColor}`}>
        <Icon size={20} className={color} />
      </div>
      <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-[var(--primary)] mt-1">{value ?? '—'}</p>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [s, setS] = useState({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/stats').then(r => setS(r.data)).finally(() => setLoading(false));
  }, []);
  const l = (v) => loading ? '…' : v;
  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[var(--primary)]">Dashboard</h1>
        <span className="text-slate-400 text-sm">{isAdmin ? 'Admin Overview' : 'Employee Portal'}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin && <Card icon={Users} label="Total Employees" value={l(s.employees)} color="text-blue-600" bgColor="bg-blue-100" to="/employees" />}
        <Card icon={Building2} label="Departments" value={l(s.departments)} color="text-emerald-600" bgColor="bg-emerald-100" to="/departments" />
        <Card icon={Briefcase} label="Positions" value={l(s.positions)} color="text-amber-600" bgColor="bg-amber-100" to="/positions" />
        <Card icon={UserMinus} label="On Leave" value={l(s.onLeave)} color="text-rose-600" bgColor="bg-rose-100" to="/report" />
        {!isAdmin && <Card icon={UserCircle} label="My Profile" value="View" color="text-purple-600" bgColor="bg-purple-100" to="/profile" />}
      </div>

      <div className="flex flex-col bg-[var(--surface)] rounded-xl shadow-sm border border-[#e2e8f0] p-6 mt-6">
        <h3 className="font-bold text-[var(--primary)]">About DAB HRMS</h3>
        <p className="text-slate-500 text-sm leading-relaxed mt-2">
          This HRMS centralizes employee, department and position records for DAB Enterprise LTD —
          replacing manual processes with a fast, consistent and reliable system. Use the top navbar
          to manage records, run searches, and generate the Employee Status (On Leave) Report.
          {!isAdmin && <> <Link to="/profile" className="text-[var(--primary)] underline">View your profile</Link> to update your information.</>}
        </p>
      </div>
    </div>
  );
}
