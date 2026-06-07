import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import toast from 'react-hot-toast';
import { UserCircle, Building2, Briefcase, Mail, Phone, MapPin, Calendar } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!user?.employeeId) {
      setLoading(false);
      return;
    }
    api.get(`/employees`).then(r => {
      const emp = r.data.find(e => e.EmpID === user.employeeId);
      if (emp) {
        setEmployee(emp);
        setForm({
          EmpFirstName: emp.EmpFirstName,
          EmpLastName: emp.EmpLastName,
          EmpTelephone: emp.EmpTelephone,
          EmpAddress: emp.EmpAddress,
        });
      }
    }).finally(() => setLoading(false));
  }, [user]);

  const save = async () => {
    try {
      await api.put(`/employees/${employee.EmpID}`, {
        ...employee,
        EmpFirstName: form.EmpFirstName,
        EmpLastName: form.EmpLastName,
        EmpTelephone: form.EmpTelephone,
        EmpAddress: form.EmpAddress,
      });
      setEmployee({ ...employee, ...form });
      toast.success('Profile updated');
      setEditing(false);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <div className="text-center py-8 text-slate-400">Loading profile…</div>;
  if (!employee) return (
    <div className="text-center py-8 text-slate-400">
      {user?.role === 'Admin' ? 'Admin profile management coming soon.' : 'No employee record linked to your account. Contact your administrator.'}
    </div>
  );

  return (
    <div className="fade-in max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <UserCircle className="text-[var(--primary)]" size={28} />
        <h1 className="text-2xl font-bold text-[var(--primary)]">My Profile</h1>
      </div>

      <div className="bg-[var(--surface)] rounded-xl shadow-sm border border-[#e2e8f0] p-6">
        <div className="flex items-center gap-4 mb-6 pb-4 border-b border-[#e2e8f0]">
          <div className="w-16 h-16 rounded-full bg-[var(--primary)] flex items-center justify-center">
            <span className="text-2xl font-bold text-white">
              {employee.EmpFirstName?.[0]}{employee.EmpLastName?.[0]}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold">{employee.EmpFirstName} {employee.EmpLastName}</h2>
            <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><Mail size={14}/> {employee.EmpEmail}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Building2 size={16} className="text-slate-400" />
            <span className="text-slate-500">Department:</span>
            <span className="font-medium">{employee.DepartName || '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Briefcase size={16} className="text-slate-400" />
            <span className="text-slate-500">Position:</span>
            <span className="font-medium">{employee.PosName || '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-slate-400" />
            {editing ? (
              <input className="input !py-1 text-sm" value={form.EmpTelephone}
                onChange={e => setForm({ ...form, EmpTelephone: e.target.value })} />
            ) : (
              <><span className="text-slate-500">Phone:</span><span className="font-medium">{employee.EmpTelephone}</span></>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-slate-400" />
            {editing ? (
              <input className="input !py-1 text-sm" value={form.EmpAddress}
                onChange={e => setForm({ ...form, EmpAddress: e.target.value })} />
            ) : (
              <><span className="text-slate-500">Address:</span><span className="font-medium">{employee.EmpAddress}</span></>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-slate-400" />
            <span className="text-slate-500">Gender:</span>
            <span className="font-medium">{employee.EmpGender}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-slate-400" />
            <span className="text-slate-500">Status:</span>
            <span className="font-medium">{employee.EmpStatus}</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#e2e8f0] flex gap-2">
          {editing ? (
            <>
              <button onClick={save} className="btn btn-primary">Save Changes</button>
              <button onClick={() => { setEditing(false); setForm({ EmpFirstName: employee.EmpFirstName, EmpLastName: employee.EmpLastName, EmpTelephone: employee.EmpTelephone, EmpAddress: employee.EmpAddress }); }} className="btn btn-outline">Cancel</button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="btn btn-primary">Edit Profile</button>
          )}
        </div>
      </div>
    </div>
  );
}
