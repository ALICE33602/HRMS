import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const PAGE_SIZE = 5;

export default function Departments() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [delId, setDelId] = useState(null);
  const [page, setPage] = useState(1);

  const load = () => api.get('/departments').then(r => setRows(r.data));
  useEffect(() => { load(); }, []);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const paged = useMemo(() => rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [rows, page]);

  const save = async (ev) => {
    ev.preventDefault();
    if (!name || name.length < 2) return toast.error('Name required');
    try {
      if (editId) await api.put(`/departments/${editId}`, { DepartName: name });
      else await api.post('/departments', { DepartName: name });
      toast.success('Saved'); setOpen(false); setName(''); setEditId(null); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Save failed'); }
  };

  const remove = async () => {
    try { await api.delete(`/departments/${delId}`); toast.success('Deleted'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-[var(--primary)]">Departments</h1>
        {isAdmin && <button onClick={() => { setEditId(null); setName(''); setOpen(true); }} className="btn btn-primary"><Plus size={16}/> New</button>}
      </div>

      <div className="glass rounded-lg overflow-hidden">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Actions</th></tr></thead>
          <tbody>
            {paged.length === 0 && <tr><td colSpan={3} className="text-center py-6 text-slate-400">No departments</td></tr>}
            {paged.map(r => (
              <tr key={r.DepartID}>
                <td>#{r.DepartID}</td><td>{r.DepartName}</td>
                <td>
                  <div className="flex gap-2">
                    {isAdmin && <button onClick={() => { setEditId(r.DepartID); setName(r.DepartName); setOpen(true); }} className="text-blue-600 hover:text-blue-800"><Pencil size={16}/></button>}
                    {isAdmin && <button onClick={() => setDelId(r.DepartID)} className="text-rose-600 hover:text-rose-800"><Trash2 size={16}/></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Department' : 'New Department'}>
        <form onSubmit={save}>
          <label className="label">Department Name</label>
          <input className="input"
            value={name} onChange={e => setName(e.target.value)} />
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={() => setOpen(false)} className="btn btn-outline">Cancel</button>
            <button className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {isAdmin && <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={remove}
        title="Delete Department" message="This will remove the department." />}
    </div>
  );
}
