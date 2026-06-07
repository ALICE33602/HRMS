import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const PAGE_SIZE = 5;

export default function Positions() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ PosName: '', RequiredQualification: '' });
  const [delId, setDelId] = useState(null);
  const [page, setPage] = useState(1);

  const load = () => api.get('/positions').then(r => setRows(r.data));
  useEffect(() => { load(); }, []);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const paged = useMemo(() => rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [rows, page]);

  const save = async (ev) => {
    ev.preventDefault();
    if (form.PosName.length < 2 || form.RequiredQualification.length < 2) return toast.error('Fill all fields');
    try {
      if (editId) await api.put(`/positions/${editId}`, form);
      else await api.post('/positions', form);
      toast.success('Saved'); setOpen(false); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Save failed'); }
  };
  const remove = async () => {
    try { await api.delete(`/positions/${delId}`); toast.success('Deleted'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-[var(--primary)]">Positions</h1>
        {isAdmin && <button onClick={() => { setEditId(null); setForm({ PosName: '', RequiredQualification: '' }); setOpen(true); }}
          className="btn btn-primary"><Plus size={16}/> New</button>}
      </div>

      <div className="glass rounded-lg overflow-hidden">
        <table>
          <thead><tr><th>Name</th><th>Required Qualification</th><th>Actions</th></tr></thead>
          <tbody>
            {paged.length === 0 && <tr><td colSpan={3} className="text-center py-6 text-slate-400">No positions</td></tr>}
            {paged.map(r => (
              <tr key={r.PosID}>
                <td>{r.PosName}</td><td>{r.RequiredQualification}</td>
                <td>
                  <div className="flex gap-2">
                    {isAdmin && <button onClick={() => { setEditId(r.PosID); setForm({ PosName: r.PosName, RequiredQualification: r.RequiredQualification }); setOpen(true); }} className="text-blue-600"><Pencil size={16}/></button>}
                    {isAdmin && <button onClick={() => setDelId(r.PosID)} className="text-rose-600"><Trash2 size={16}/></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Position' : 'New Position'}>
        <form onSubmit={save} className="grid gap-3">
          <div>
            <label className="label">Position Name</label>
            <input className="input"
              value={form.PosName} onChange={e => setForm({ ...form, PosName: e.target.value })} />
          </div>
          <div>
            <label className="label">Required Qualification</label>
            <input className="input"
              value={form.RequiredQualification} onChange={e => setForm({ ...form, RequiredQualification: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn btn-outline">Cancel</button>
            <button className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {isAdmin && <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={remove}
        title="Delete Position" message="This will remove the position." />}
    </div>
  );
}
