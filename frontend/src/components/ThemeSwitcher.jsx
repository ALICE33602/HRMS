import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Palette } from 'lucide-react';

export default function ThemeSwitcher() {
  const { themes, theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-white/80 hover:text-white text-sm px-2 py-1 rounded-md hover:bg-white/10 transition-all">
        <Palette size={16}/>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 bg-[var(--surface)] rounded-lg shadow-xl border border-[#e2e8f0] p-3 w-48">
            <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Theme</p>
            <div className="flex flex-col gap-1">
              {themes.map(t => (
                <button key={t.id}
                  onClick={() => { setTheme(t); setOpen(false); }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all text-left ${
                    theme.id === t.id ? 'bg-slate-100 font-semibold text-[var(--primary)]' : 'text-slate-700 hover:bg-slate-50'
                  }`}>
                  <span className="w-5 h-5 rounded-full border border-slate-200 flex items-center justify-center overflow-hidden">
                    <span className="w-1/2 h-full" style={{ background: t.primary }} />
                    <span className="w-1/2 h-full" style={{ background: t.bg }} />
                  </span>
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
