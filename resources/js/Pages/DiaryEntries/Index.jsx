import React, { useState, useCallback } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import SelectInput from '@/Components/SelectInput';
import { debounce } from 'lodash';

const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) : '';
const fmtShort = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
const fmtTime = (d) => d ? new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';

export default function DiaryIndex({ auth, entries = [], modules = [], groups = [], filters = {} }) {
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [searchVal, setSearchVal] = useState(filters.search || '');

    const applyFilters = (newFilters) => {
        router.get(route('diary-entries.index'), {
            ...filters,
            ...newFilters,
        }, { preserveState: true, replace: true });
    };

    const debouncedSearch = useCallback(
        debounce((val) => applyFilters({ search: val || undefined }), 400),
        [filters]
    );

    const clearFilters = () => {
        setSearchVal('');
        router.get(route('diary-entries.index'), {}, { preserveState: true, replace: true });
    };

    const hasFilters = filters.module_id || filters.group_id || filters.date || filters.search;

    // Group entries by date
    const grouped = entries.reduce((acc, entry) => {
        const date = entry.session_date;
        if (!acc[date]) acc[date] = [];
        acc[date].push(entry);
        return acc;
    }, {});

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Cahier de Texte</h1>
                        <p className="text-sm text-slate-500 mt-0.5">
                            {entries.length} séance{entries.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <Link href={route('diary-entries.create')} className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Nouvelle séance
                    </Link>
                </div>
            }
        >
            <Head title="Cahier de Texte" />

            {/* Filters */}
            <div className="card p-4 mb-6">
                <div className="flex flex-wrap items-end gap-3">
                    {/* Search */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Rechercher</label>
                        <div className="relative">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                value={searchVal}
                                onChange={(e) => {
                                    setSearchVal(e.target.value);
                                    debouncedSearch(e.target.value);
                                }}
                                placeholder="Contenu de la séance..."
                                className="field pl-10 w-full"
                            />
                        </div>
                    </div>

                    {/* Module filter */}
                    <div className="w-48">
                        <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Module</label>
                        <SelectInput
                            options={modules.map(m => ({ value: m.id, label: m.name }))}
                            value={filters.module_id || ''}
                            onChange={(val) => applyFilters({ module_id: val || undefined })}
                            placeholder="Tous"
                        />
                    </div>

                    {/* Group filter */}
                    <div className="w-40">
                        <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Groupe</label>
                        <SelectInput
                            options={groups.map(g => ({ value: g.id, label: g.name }))}
                            value={filters.group_id || ''}
                            onChange={(val) => applyFilters({ group_id: val || undefined })}
                            placeholder="Tous"
                        />
                    </div>

                    {/* Date filter */}
                    <div className="w-44">
                        <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Date</label>
                        <input
                            type="date"
                            value={filters.date || ''}
                            onChange={(e) => applyFilters({ date: e.target.value || undefined })}
                            className="field w-full"
                        />
                    </div>

                    {/* Clear */}
                    {hasFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-sm font-medium text-slate-400 hover:text-danger-600 transition-colors pb-2"
                        >
                            Effacer
                        </button>
                    )}
                </div>
            </div>

            {/* Entries */}
            {entries.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">
                        {hasFilters ? 'Aucune séance trouvée avec ces filtres.' : 'Aucune séance enregistrée.'}
                    </p>
                    {!hasFilters && (
                        <Link href={route('diary-entries.create')} className="text-primary-600 hover:text-primary-700 text-sm font-semibold mt-2 inline-block">
                            Créer la première séance
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(grouped).map(([date, dateEntries]) => (
                        <div key={date}>
                            {/* Date header */}
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 capitalize">{fmt(date)}</p>
                                    <p className="text-xs text-slate-400">{dateEntries.length} séance{dateEntries.length > 1 ? 's' : ''}</p>
                                </div>
                            </div>

                            {/* Entries for this date */}
                            <div className="space-y-3 ml-[52px]">
                                {dateEntries.map((entry) => (
                                    <div key={entry.id} className="card p-5 hover:shadow-md transition-shadow group">
                                        <div className="flex items-start justify-between gap-4">
                                            {/* Left: content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                                    <span className="badge-primary">{entry.module?.name}</span>
                                                    <span className="badge-neutral">{entry.group?.name}</span>
                                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        {fmtTime(entry.start_time)} — {fmtTime(entry.end_time)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-700 leading-relaxed line-clamp-2">{entry.content}</p>
                                            </div>

                                            {/* Right: actions */}
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                                <Link
                                                    href={route('diary-entries.show', entry.id)}
                                                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                    title="Voir"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </Link>
                                                <Link
                                                    href={route('diary-entries.edit', entry.id)}
                                                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                    title="Modifier"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </Link>
                                                <button
                                                    onClick={() => setConfirmDelete(entry.id)}
                                                    className="p-2 text-slate-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Supprimer la séance"
                message="Êtes-vous sûr de vouloir supprimer cette séance du cahier de texte ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(route('diary-entries.destroy', confirmDelete), { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
