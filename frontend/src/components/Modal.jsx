export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 pb-4 fade-in"
         style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
         onClick={onClose}>
      <div className={`bg-[var(--surface)] rounded-lg shadow-xl w-full ${maxWidth} flex flex-col max-h-[90vh] border border-[#e2e8f0]`}
           onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 pb-0 shrink-0">
          <h3 className="text-lg font-bold text-[var(--primary)]">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button>
        </div>
        <div className="overflow-y-auto p-4">
          {children}
        </div>
      </div>
    </div>
  );
}
