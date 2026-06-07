import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { KeyRound } from 'lucide-react';

export default function Forgot() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const findUser = async (ev) => {
    ev.preventDefault();
    try {
      const { data } = await api.get(`/auth/secret-question/${encodeURIComponent(email)}`);
      setQuestion(data.secretQuestion);
      setStep(2);
    } catch (e) { toast.error(e.response?.data?.message || 'Not found'); }
  };

  const reset = async (ev) => {
    ev.preventDefault();
    if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(newPassword))
      return toast.error('Password must be strong (8+, upper, lower, digit, symbol)');
    try {
      await api.post('/auth/reset-password', { email, secretAnswer: answer, newPassword });
      toast.success('Password reset successful');
      nav('/login');
    } catch (e) { toast.error(e.response?.data?.message || 'Reset failed'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg)]">
      <form onSubmit={step === 1 ? findUser : reset} className="bg-[var(--surface)] rounded-lg shadow-lg p-8 w-full max-w-md fade-in">
        <div className="flex items-center gap-2 mb-6">
          <KeyRound className="text-[var(--primary)]" />
          <h1 className="text-2xl font-bold text-[var(--primary)]">Password Recovery</h1>
        </div>

        {step === 1 && (
          <>
            <label className="label">Email</label>
            <input type="email" className="input"
              value={email} onChange={e => setEmail(e.target.value)} required />
            <button className="btn btn-primary w-full justify-center mt-5">Continue</button>
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-sm text-slate-600 mb-1">Secret question:</p>
            <p className="font-semibold mb-3">{question}</p>
            <label className="label">Your Answer</label>
            <input className="input"
              value={answer} onChange={e => setAnswer(e.target.value)} required />
            <label className="label mt-2">New Password</label>
            <input type="password" className="input"
              value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
            <button className="btn btn-primary w-full justify-center mt-5">Reset Password</button>
          </>
        )}

        <p className="text-sm text-center mt-4 text-slate-600">
          <Link to="/login" className="hover:underline">Back to login</Link>
        </p>
      </form>
    </div>
  );
}
