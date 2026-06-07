import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

const PAGE_SIZE = 5;
const STATUSES = ['active', 'on leave', 'left', 'blacklisted', 'deceased', 'on mission'];

const emptyForm = {
  EmpFirstName: '', EmpLastName: '', EmpGender: 'Male', EmpDateOfBirth: '',
  EmpEmail: '', EmpTelephone: '', EmpAddress: '', EmpHireDate: '',
  EmpStatus: 'active', DepartID: '', PosID: ''
};

const nameRe = /^[A-Za-z\s'-]{3,}$/;
const phoneRe = /^(079|078|072|073)\d{7}$/;

export default function Employees() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [delId, setDelId] = useState(null);
  const [deps, setDeps] = useState([]);
  const [pos, setPos] = useState([]);

  const load = () => api.get('/employees', { params: { search } }).then(r => setRows(r.data));
  useEffect(() => { load(); }, [search]);
  useEffect(() => {
    api.get('/departments').then(r => setDeps(r.data));
    api.get('/positions').then(r => setPos(r.data));
  }, []);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const paged = useMemo(() => rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [rows, page]);

  const openCreate = () => { setForm(emptyForm); setEditId(null); setErrors({}); setOpen(true); };
  const openEdit = (r) => {
    setEditId(r.EmpID);
    setForm({
      ...r,
      EmpDateOfBirth: r.EmpDateOfBirth?.slice(0, 10) || '',
      EmpHireDate: r.EmpHireDate?.slice(0, 10) || '',
      DepartID: r.DepartID || '', PosID: r.PosID || '',
    });
    setErrors({}); setOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!nameRe.test(form.EmpFirstName)) e.EmpFirstName = 'Min 3 letters; no symbols/numbers';
    if (!nameRe.test(form.EmpLastName)) e.EmpLastName = 'Min 3 letters; no symbols/numbers';
    if (!form.EmpDateOfBirth) e.EmpDateOfBirth = 'Required';
    if (!/^\S+@\S+\.\S+$/.test(form.EmpEmail)) e.EmpEmail = 'Valid email required';
    if (!phoneRe.test(form.EmpTelephone)) e.EmpTelephone = 'Must be 10 digits starting with 079/078/072/073';
    if (!form.EmpAddress || form.EmpAddress.length < 3) e.EmpAddress = 'Address required';
    if (!form.EmpHireDate) e.EmpHireDate = 'Required';
    if (!form.DepartID) e.DepartID = 'Required';
    if (!form.PosID) e.PosID = 'Required';
    setErrors(e); return Object.keys(e).length === 0;
  };

  const save = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    try {
      if (editId) { await api.put(`/employees/${editId}`, form); toast.success('Employee updated'); }
      else { await api.post('/employees', form); toast.success('Employee created'); }
      setOpen(false); load();
    } catch (e) {
      const msg = e.response?.data?.message || 'Save failed';
      if (msg.toLowerCase().includes('first name')) setErrors(prev => ({ ...prev, EmpFirstName: msg }));
      else if (msg.toLowerCase().includes('last name')) setErrors(prev => ({ ...prev, EmpLastName: msg }));
      else if (msg.toLowerCase().includes('email')) setErrors(prev => ({ ...prev, EmpEmail: msg }));
      else toast.error(msg);
    }
  };

  const remove = async () => {
    try { await api.delete(`/employees/${delId}`); toast.success('Deleted'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); }
  };

  const statusClass = (s) => ({
    'active': 'badge-active', 'on leave': 'badge-leave', 'on mission': 'badge-mission',
  })[s] || 'badge-left';

  return (
    <div className="fade-in">
      <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-[var(--primary)]">Employees</h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-8" placeholder="Search…" value={search}
                   onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          {isAdmin && <button onClick={openCreate} className="btn btn-primary"><Plus size={16}/> New</button>}
        </div>
      </div>

      <div className="glass rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>First Name</th><th>Last Name</th><th>Email</th><th>Phone</th>
                <th>Department</th><th>Position</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && (
                <tr><td colSpan={8} className="text-center text-slate-400 py-6">No employees found</td></tr>
              )}
              {paged.map(r => (
                <tr key={r.EmpID}>
                  <td className="font-medium">{r.EmpFirstName}</td>
                  <td>{r.EmpLastName}</td>
                  <td>{r.EmpEmail}</td>
                  <td>{r.EmpTelephone}</td>
                  <td>{r.DepartName || '—'}</td>
                  <td>{r.PosName || '—'}</td>
                  <td><span className={`badge ${statusClass(r.EmpStatus)}`}>{r.EmpStatus}</span></td>
                  <td>
                    <div className="flex gap-2">
                      {isAdmin && <button onClick={() => openEdit(r)} className="text-blue-600 hover:text-blue-800"><Pencil size={16}/></button>}
                      {isAdmin && <button onClick={() => setDelId(r.EmpID)} className="text-rose-600 hover:text-rose-800"><Trash2 size={16}/></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Employee' : 'New Employee'} maxWidth="max-w-2xl">
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            ['EmpFirstName', 'First Name', 'text', 'e.g. Jean'],
            ['EmpLastName', 'Last Name', 'text', 'e.g. Mugisha'],
            ['EmpEmail', 'Email', 'email', 'e.g. jean@dab.rw'],
            ['EmpTelephone', 'Phone (07X XXX XX XX)', 'text', 'e.g. 0788123456'],
            ['EmpDateOfBirth', 'Date of Birth', 'date', 'e.g. 1992-04-12'],
            ['EmpHireDate', 'Hire Date', 'date', 'e.g. 2022-01-10'],
            ['EmpAddress', 'Address', 'text', 'e.g. Kigali'],
          ].map(([k, lab, t, hint]) => (
            <div key={k}>
              <label className="label">{lab}</label>
              <input type={t} className="input" placeholder={t === 'date' ? '' : hint}
                title={hint} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
              {errors[k] && <p className="err">{errors[k]}</p>}
            </div>
          ))}
          <div>
            <label className="label">Gender</label>
            <select className="input"
              value={form.EmpGender} onChange={e => setForm({ ...form, EmpGender: e.target.value })}>
              <option>Male</option><option>Female</option>
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input"
              value={form.EmpStatus} onChange={e => setForm({ ...form, EmpStatus: e.target.value })}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Department</label>
            <select className="input"
              value={form.DepartID} onChange={e => setForm({ ...form, DepartID: e.target.value })}>
              <option value="">— select —</option>
              {deps.map(d => <option key={d.DepartID} value={d.DepartID}>{d.DepartName}</option>)}
            </select>
            {errors.DepartID && <p className="err">{errors.DepartID}</p>}
          </div>
          <div>
            <label className="label">Position</label>
            <select className="input"
              value={form.PosID} onChange={e => setForm({ ...form, PosID: e.target.value })}>
              <option value="">— select —</option>
              {pos.map(p => <option key={p.PosID} value={p.PosID}>{p.PosName}</option>)}
            </select>
            {errors.PosID && <p className="err">{errors.PosID}</p>}
          </div>
          <div className="md:col-span-2 flex justify-end gap-2 mt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn btn-outline">Cancel</button>
            <button className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {isAdmin && <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={remove}
        title="Delete Employee" message="This will permanently remove this employee record." />}
    </div>
  );
}
