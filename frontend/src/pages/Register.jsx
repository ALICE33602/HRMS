import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { UserPlus, Building } from 'lucide-react';

const SECRET_QS = [
  'Favorite color',
  'Name of your first pet',
  'City where you were born',
  'Your mother\'s maiden name',
];

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '', confirm: '', secretQuestion: SECRET_QS[0], secretAnswer: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Valid email required';
    if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(f.password))
      e.password = 'Min 8 chars, uppercase, lowercase, digit & symbol';
    if (f.password !== f.confirm) e.confirm = 'Passwords do not match';
    if (!f.secretAnswer || f.secretAnswer.length < 2) e.secretAnswer = 'Secret answer required (min 2 chars)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        email: f.email,
        password: f.password,
        secretQuestion: f.secretQuestion,
        secretAnswer: f.secretAnswer,
      });
      toast.success(data.message || 'Registration successful!');
      nav('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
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
          <UserPlus className="text-[var(--primary)]" />
          <h1 className="text-2xl font-bold text-[var(--primary)]">Employee Registration</h1>
        </div>

        <p className="text-sm text-slate-500 mb-4">
          Use the email your administrator registered for you.
        </p>

        <label className="label">Email</label>
        <input type="email" className="input"
          value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
        {errors.email && <p className="err">{errors.email}</p>}

        <label className="label mt-3">Password</label>
        <input type="password" className="input"
          value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
        {errors.password && <p className="err">{errors.password}</p>}

        <label className="label mt-3">Confirm Password</label>
        <input type="password" className="input"
          value={f.confirm} onChange={e => setF({ ...f, confirm: e.target.value })} />
        {errors.confirm && <p className="err">{errors.confirm}</p>}

        <label className="label mt-3">Secret Question</label>
        <select className="input"
          value={f.secretQuestion} onChange={e => setF({ ...f, secretQuestion: e.target.value })}>
          {SECRET_QS.map(q => <option key={q}>{q}</option>)}
        </select>

        <label className="label mt-2">Secret Answer</label>
        <input className="input"
          value={f.secretAnswer} onChange={e => setF({ ...f, secretAnswer: e.target.value })} />
        {errors.secretAnswer && <p className="err">{errors.secretAnswer}</p>}

        <button disabled={loading} className="btn btn-primary w-full justify-center mt-5">
          {loading ? 'Registering…' : 'Register'}
        </button>

        <p className="text-sm text-center mt-4 text-slate-600">
          Already have an account? <Link to="/login" className="text-[var(--primary)] font-semibold hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}
