import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Download, FileText, Search, Calendar, CalendarRange, Users } from 'lucide-react';
import Pagination from '../components/Pagination';

const PAGE_SIZE = 5;
const TABS = [
  { id: 'onleave', label: 'On Leave', icon: Users },
  { id: 'daily', label: 'Daily Report', icon: Calendar },
  { id: 'monthly', label: 'Monthly Report', icon: CalendarRange },
];

export default function Report() {
  const [tab, setTab] = useState('onleave');
  const [data, setData] = useState({ total: 0, rows: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const fetchReport = () => {
    setLoading(true);
    setPage(1);
    const requests = {
      onleave: () => api.get('/reports/on-leave'),
      daily: () => api.get('/reports/daily', { params: { date } }),
      monthly: () => api.get('/reports/monthly', { params: { year: month.slice(0, 4), month: month.slice(5, 7) } }),
    };
    requests[tab]().then(r => setData(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchReport(); }, [tab]);
  useEffect(() => { if (tab !== 'onleave') fetchReport(); }, [date, month]);

  const filtered = useMemo(() => {
    if (!search) return data.rows;
    const q = search.toLowerCase();
    return data.rows.filter(e =>
      e.EmpFirstName?.toLowerCase().includes(q) ||
      e.EmpLastName?.toLowerCase().includes(q) ||
      e.EmpEmail?.toLowerCase().includes(q) ||
      e.EmpTelephone?.includes(q) ||
      e.DepartName?.toLowerCase().includes(q) ||
      e.PosName?.toLowerCase().includes(q)
    );
  }, [search, data]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCsv = () => {
    const rows = [['EmpID', 'First Name', 'Last Name', 'Gender', 'Email', 'Phone', 'Department', 'Position', 'Status', 'Hire Date']];
    for (const e of data.rows) rows.push([e.EmpID, e.EmpFirstName, e.EmpLastName, e.EmpGender, e.EmpEmail, e.EmpTelephone, e.DepartName, e.PosName, e.EmpStatus, e.EmpHireDate?.slice(0, 10)]);
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `report-${tab}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success('CSV downloaded');
  };

  return (
    <div className="fade-in">
      <div className="flex items-center gap-2 mb-4">
        <FileText/> <h1 className="text-2xl font-bold text-[var(--primary)]">Reports</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-white rounded-lg shadow-sm border border-[#e2e8f0] p-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              tab === t.id ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}>
            <t.icon size={16}/> {t.label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
        <div className="flex gap-2 items-center">
          {tab === 'daily' && (
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="input !w-auto" />
          )}
          {tab === 'monthly' && (
            <input type="month" value={month} onChange={e => setMonth(e.target.value)}
              className="input !w-auto" />
          )}
          {tab === 'onleave' && (
            <span className="text-slate-500 text-sm">Employees currently on leave</span>
          )}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-8" placeholder="Search…" value={search}
                   onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <button onClick={exportCsv} className="btn btn-primary"><Download size={16}/> Export CSV</button>
        </div>
      </div>

      {/* Summary */}
      {!loading && (
        <div className="bg-white rounded-lg shadow-sm border border-[#e2e8f0] p-4 mb-4">
          <p className="text-slate-600 text-sm">
            {tab === 'daily' && <>Employees hired on <strong>{date}</strong>: </>}
            {tab === 'monthly' && <><strong>{data.label || month}</strong> hires: </>}
            {tab === 'onleave' && <>Total employees <strong>on leave</strong>: </>}
            <span className="text-xl font-bold text-[var(--primary)]">{data.total}</span>
          </p>
        </div>
      )}

      {/* Table */}
      {loading ? <p className="text-slate-400">Loading report…</p> : (
        <div className="bg-white rounded-lg shadow-sm border border-[#e2e8f0] overflow-hidden">
          {paged.length === 0 ? (
            <div className="p-6 text-center text-slate-400">No records found.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th><th>Name</th><th>Gender</th><th>Email</th>
                      <th>Phone</th><th>Department</th><th>Position</th><th>Status</th><th>Hire Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map(e => (
                      <tr key={e.EmpID}>
                        <td>#{e.EmpID}</td>
                        <td className="font-medium">{e.EmpFirstName} {e.EmpLastName}</td>
                        <td>{e.EmpGender}</td>
                        <td>{e.EmpEmail}</td>
                        <td>{e.EmpTelephone}</td>
                        <td>{e.DepartName || '—'}</td>
                        <td>{e.PosName || '—'}</td>
                        <td><span className={`badge ${e.EmpStatus === 'active' ? 'badge-active' : e.EmpStatus === 'on leave' ? 'badge-leave' : e.EmpStatus === 'on mission' ? 'badge-mission' : 'badge-left'}`}>{e.EmpStatus}</span></td>
                        <td>{e.EmpHireDate?.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
