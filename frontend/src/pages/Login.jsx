import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { LogIn, Building } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email required';
    if (!form.password) e.password = 'Password required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      nav('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[var(--bg)]">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center">
          <Building className="text-white" size={22} />
        </div>
        <div>
          <div className="text-xl font-bold text-[var(--primary)]">DAB HRMS</div>
          <div className="text-[10px] text-slate-400 leading-tight">Enterprise LTD</div>
        </div>
      </div>
      <form onSubmit={submit} className="bg-[var(--surface)] rounded-lg shadow-lg p-8 w-full max-w-md fade-in">
        <div className="flex items-center gap-2 mb-6">
          <LogIn className="text-[var(--primary)]" />
          <h1 className="text-2xl font-bold text-[var(--primary)]">Login</h1>
        </div>

        <label className="label">Email</label>
        <input type="email" className="input"
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        {errors.email && <p className="err">{errors.email}</p>}

        <label className="label mt-3">Password</label>
        <input type="password" className="input"
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        {errors.password && <p className="err">{errors.password}</p>}

        <button disabled={loading} className="btn btn-primary w-full justify-center mt-5">
          {loading ? 'Signing in…' : 'Login'}
        </button>

        <p className="text-sm text-center mt-4 text-slate-600">
          No account yet? <Link to="/register" className="text-[var(--primary)] font-semibold hover:underline">Register</Link>
        </p>
        <p className="text-sm text-center mt-1 text-slate-600">
          <Link to="/forgot" className="hover:underline">Forgot password?</Link>
        </p>
      </form>
    </div>
  );
}
