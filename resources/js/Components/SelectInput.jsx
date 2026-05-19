import { useState, useRef, useEffect } from 'react';

export default function SelectInput({
    options = [],
    value,
    onChange,
    placeholder = 'Sélectionner...',
    className = '',
    disabled = false,
    error,
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);
    const searchRef = useRef(null);

    const selected = options.find((o) => String(o.value) === String(value));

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
        if (open && searchRef.current) {
            searchRef.current.focus();
        }
    }, [open]);

    const filtered = options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div ref={ref} className={`relative ${className}`}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen(!open)}
                className={`flex w-full items-center justify-between rounded-lg border bg-white px-3.5 py-2.5 text-sm shadow-xs transition-colors text-left ${
                    error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-100' : 'border-surface-300 focus:border-primary-500 focus:ring-primary-100'
                } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-surface-300'} focus:ring-2 focus:outline-none`}
            >
                <span className={selected ? 'text-slate-900' : 'text-slate-400'}>
                    {selected ? selected.label : placeholder}
                </span>
                <svg
                    className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
                    viewBox="0 0 16 16"
                    fill="none"
                >
                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            {open && (
                <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-surface-200 bg-white shadow-elevated">
                    {options.length > 6 && (
                        <div className="border-b border-surface-200 p-2">
                            <input
                                ref={searchRef}
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher..."
                                className="w-full rounded-lg border-0 bg-surface-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-100"
                            />
                        </div>
                    )}
                    <ul className="max-h-60 overflow-y-auto py-1">
                        {filtered.length === 0 && (
                            <li className="px-3 py-2 text-sm text-slate-400">Aucun résultat</li>
                        )}
                        {filtered.map((option) => (
                            <li key={option.value}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(option.value);
                                        setOpen(false);
                                        setSearch('');
                                    }}
                                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-primary-50 ${
                                        String(option.value) === String(value)
                                            ? 'bg-primary-50 font-semibold text-primary-700'
                                            : 'text-slate-700'
                                    }`}
                                >
                                    {String(option.value) === String(value) && (
                                        <svg className="h-3.5 w-3.5 shrink-0 text-primary-600" viewBox="0 0 14 14" fill="none">
                                            <path d="M2.5 7.5l3 3 6-6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                    <span>{option.label}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {error && <p className="mt-1 text-xs text-danger-600">{error}</p>}
        </div>
    );
}
