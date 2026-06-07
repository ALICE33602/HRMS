import { Link } from 'react-router-dom';
import { Building2, Users, ClipboardList, ShieldCheck, UserPlus, KeyRound, LayoutDashboard, UserCheck, Search, FileText } from 'lucide-react';
import Footer from '../components/Footer';
import ScrollToTop from '../components/ScrollToTop';

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col fade-in bg-[var(--bg)]">
      <header className="bg-[var(--primary)] mx-4 mt-4 rounded-lg px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
            <Building2 className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl text-white">DAB HRMS</span>
        </div>
        <nav className="flex gap-3">
          <Link to="/login" className="btn btn-outline !border-white/40 !text-white hover:!bg-white/10">Login</Link>
          <Link to="/register" className="btn !bg-white !text-[var(--primary)] hover:!bg-white/90 !border-0">Register</Link>
        </nav>
      </header>

      <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
        {/* Hero */}
        <section className="bg-[var(--surface)] rounded-xl shadow-lg p-10 md:p-14 my-8 text-center fade-in border border-[#e2e8f0]">
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center mx-auto mb-6">
            <Building2 className="text-[var(--primary)]" size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[var(--primary)]">Human Resource Management System</h1>
          <p className="text-lg text-slate-500 max-w-3xl mx-auto mb-8 leading-relaxed">
            A modern, secure platform for DAB Enterprise LTD to manage employees, departments,
            positions, payroll, and access control — with JWT authentication, role-based permissions,
            and admin approval registration.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/login" className="btn btn-primary px-8">Get Started</Link>
            <Link to="/register" className="btn btn-outline px-8">Create Account</Link>
          </div>
        </section>

        {/* Features */}
        <section className="grid md:grid-cols-3 gap-5 mb-8">
          {[
            { icon: UserCheck, t: 'Admin Approval Registration', d: 'Admins create employee records; employees register only with a pre-approved email.' },
            { icon: ShieldCheck, t: 'Role-Based Access Control', d: 'Full CRUD for admins, restricted view/edit for employees. Delete actions are admin-only.' },
            { icon: LayoutDashboard, t: 'Admin & Employee Dashboards', d: 'Role-specific dashboards with stats, quick links, and profile management.' },
            { icon: Users, t: 'Employee Management', d: 'Centralized employee profiles with search, pagination, status tracking, and CRUD.' },
            { icon: Search, t: 'Departments & Positions', d: 'Organize your workforce by department structure and position qualifications.' },
            { icon: FileText, t: 'Reports & CSV Export', d: 'Generate on-leave, daily, and monthly reports with one-click CSV download.' },
          ].map((f, i) => (
            <div key={i} className="bg-[var(--surface)] rounded-xl shadow-sm border border-[#e2e8f0] p-5 hover:-translate-y-1 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center mb-3">
                <f.icon className="text-[var(--primary)]" size={20} />
              </div>
              <h3 className="font-bold text-[var(--primary)]">{f.t}</h3>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">{f.d}</p>
            </div>
          ))}
        </section>

        {/* How it works */}
        <section className="bg-[var(--surface)] rounded-xl shadow-sm border border-[#e2e8f0] p-8 mb-8">
          <h2 className="text-2xl font-bold text-center text-[var(--primary)] mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '1', icon: UserPlus, t: 'Admin Creates Employee', d: 'An admin adds your employee record with your email, name, department, and position.' },
              { step: '2', icon: KeyRound, t: 'Employee Registers', d: 'You register using that same email and set your password and a secret question for recovery.' },
              { step: '3', icon: LayoutDashboard, t: 'Access the System', d: 'Login to view your profile, department, position, and reports — all based on your role.' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-full bg-[var(--primary)] text-white flex items-center justify-center mx-auto mb-3 text-lg font-bold">{item.step}</div>
                <div className="w-10 h-10 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center mx-auto mb-2">
                  <item.icon className="text-[var(--primary)]" size={18} />
                </div>
                <h3 className="font-bold text-[var(--primary)]">{item.t}</h3>
                <p className="text-sm text-slate-500 mt-1">{item.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Credentials */}
        <section className="bg-[var(--surface)] rounded-xl shadow-sm border border-[#e2e8f0] p-8 mb-8">
          <h2 className="text-xl font-bold text-center text-[var(--primary)] mb-4">Test Credentials</h2>
          <div className="grid md:grid-cols-2 gap-4 max-w-lg mx-auto">
            <div className="border border-[#e2e8f0] rounded-lg p-4 text-sm">
              <p className="font-bold text-[var(--primary)]">Admin Account</p>
              <p className="text-slate-500 mt-1">admin@gmail.com</p>
              <p className="text-slate-500">admin123</p>
              <p className="text-xs text-slate-400 mt-1">Full system access</p>
            </div>
            <div className="border border-[#e2e8f0] rounded-lg p-4 text-sm">
              <p className="font-bold text-[var(--primary)]">Employee Account</p>
              <p className="text-slate-500 mt-1">jean@dab.rw</p>
              <p className="text-slate-500">ask administrator</p>
              <p className="text-xs text-slate-400 mt-1">Limited role-based access</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ScrollToTop />
    </div>
  );
}
