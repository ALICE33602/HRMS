export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);
  return (
    <div className="flex items-center justify-center gap-1 mt-4 flex-wrap">
      <button className="btn btn-outline !py-1 !px-3" disabled={page === 1} onClick={() => onChange(page - 1)}>Prev</button>
      {pages.map(p => (
        <button key={p}
          onClick={() => onChange(p)}
          className={`btn !py-1 !px-3 ${p === page ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
      ))}
      <button className="btn btn-outline !py-1 !px-3" disabled={page === totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}
