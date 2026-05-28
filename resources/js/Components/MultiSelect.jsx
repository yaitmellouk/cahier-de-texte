import { useState, useRef, useEffect } from 'react';

export default function MultiSelect({
    options = [],
    value = [],
    onChange,
    placeholder = 'Sélectionner...',
    className = '',
    error,
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);
    const searchRef = useRef(null);

    const selected = options.filter((o) => value.map(String).includes(String(o.value)));

    useEffect(() => {
        function handleClickOutside(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
                setSearch('');
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (open && searchRef.current) searchRef.current.focus();
    }, [open]);

    const filtered = options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase())
    );

    const toggle = (val) => {
        const strVal = String(val);
        const current = value.map(String);
        if (current.includes(strVal)) {
            onChange(value.filter((v) => String(v) !== strVal));
        } else {
            onChange([...value, val]);
        }
    };

    return (
        <div ref={ref} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`field flex w-full items-center justify-between text-left ${
                    error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20' : ''
                }`}
            >
                <span className={selected.length > 0 ? 'text-slate-800' : 'text-slate-400'}>
                    {selected.length > 0
                        ? `${selected.length} sélectionné${selected.length > 1 ? 's' : ''}`
                        : placeholder}
                </span>
                <svg
                    className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
                    viewBox="0 0 16 16"
                    fill="none"
                >
                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            {selected.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.map((s) => (
                        <span
                            key={s.value}
                            className="inline-flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700"
                        >
                            {s.label}
                            <button
                                type="button"
                                onClick={() => toggle(s.value)}
                                className="ml-0.5 text-accent-500 hover:text-accent-800"
                            >
                                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                                    <path d="M3 3l6 6m0-6L3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                            </button>
                        </span>
                    ))}
                </div>
            )}

            {open && (
                <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-surface-200 bg-white shadow-elevated">
                    {options.length > 6 && (
                        <div className="border-b border-surface-100 p-2">
                            <input
                                ref={searchRef}
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher..."
                                className="w-full rounded-lg border-0 bg-surface-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-100"
                            />
                        </div>
                    )}
                    <ul className="max-h-60 overflow-y-auto py-1">
                        {filtered.length === 0 && (
                            <li className="px-3 py-2 text-sm text-slate-400">Aucun résultat</li>
                        )}
                        {filtered.map((option) => {
                            const isSelected = value.map(String).includes(String(option.value));
                            return (
                                <li key={option.value}>
                                    <button
                                        type="button"
                                        onClick={() => toggle(option.value)}
                                        className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition hover:bg-primary-50 ${
                                            isSelected ? 'bg-primary-50/50' : ''
                                        }`}
                                    >
                                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                            isSelected
                                                ? 'border-primary-600 bg-primary-600'
                                                : 'border-surface-300 bg-white'
                                        }`}>
                                            {isSelected && (
                                                <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 10 10" fill="none">
                                                    <path d="M1.5 5.5l2.5 2.5 4.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            )}
                                        </span>
                                        <span className="text-slate-800">{option.label}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            {error && <p className="mt-1 text-xs text-danger-500">{error}</p>}
        </div>
    );
}
