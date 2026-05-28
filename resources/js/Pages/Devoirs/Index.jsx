import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList } from '@/Components/AttachmentUpload';
import FileViewerModal from '@/Components/FileViewerModal';
import Pagination from '@/Components/Pagination';
import ConfirmModal from '@/Components/ConfirmModal';
import SelectInput from '@/Components/SelectInput';

const fmt = (d) => d
    ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';

function Deadline({ devoir }) {
    if (devoir.is_overdue)
        return <span className="badge-danger">Expire · {fmt(devoir.deadline)}</span>;
    if (devoir.is_approaching)
        return <span className="badge-warning">Echeance proche · {fmt(devoir.deadline)}</span>;
    return <span className="text-sm text-slate-500">Echeance · {fmt(devoir.deadline)}</span>;
}

function Completion({ completed, total }) {
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return (
        <div className="flex flex-col items-end gap-1.5">
            <span className="text-lg font-bold text-slate-900 tabular-nums">
                {completed}<span className="text-slate-400">/{total}</span>
            </span>
            {total > 0 && (
                <div className="h-1 w-24 rounded-full bg-surface-200">
                    <div className="h-full rounded-full bg-primary-600 transition-all duration-700" style={{ width: `${pct}%` }} />
                </div>
            )}
        </div>
    );
}

function SubmissionsPanel({ completions, onViewFile }) {
    if (!completions || completions.length === 0)
        return <p className="py-6 text-center text-sm text-slate-500">Aucune soumission pour l'instant.</p>;

    return (
        <div className="divide-y divide-surface-200">
            {completions.map((c) => (
                <div key={c.id} className="py-5 first:pt-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-sm font-semibold text-white">
                                {c.student?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900">{c.student?.name}</p>
                                <p className="text-xs text-slate-500">{c.student?.email}</p>
                            </div>
                        </div>
                        <span className="text-xs text-slate-400">Soumis · {fmt(c.completed_at)}</span>
                    </div>

                    {c.submission_text && (
                        <div className="mt-3 border-l-2 border-primary-200 pl-4">
                            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">Reponse</p>
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{c.submission_text}</p>
                        </div>
                    )}

                    {c.submission_file_url && (
                        <button
                            type="button"
                            onClick={() => onViewFile && onViewFile({
                                url: c.submission_file_url,
                                original_name: c.submission_file_name || 'Fichier soumis',
                                mime_type: c.submission_file_name?.endsWith('.pdf') ? 'application/pdf'
                                    : c.submission_file_name?.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image/' + c.submission_file_name.split('.').pop()
                                    : c.submission_file_name?.match(/\.(mp4|webm|avi|mov)$/i) ? 'video/' + c.submission_file_name.split('.').pop()
                                    : 'application/octet-stream',
                                type: c.submission_file_name?.endsWith('.pdf') ? 'file'
                                    : c.submission_file_name?.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image'
                                    : c.submission_file_name?.match(/\.(mp4|webm|avi|mov)$/i) ? 'video'
                                    : 'file',
                            })}
                            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            {c.submission_file_name || 'Voir le fichier'}
                        </button>
                    )}

                    {!c.submission_text && !c.submission_file_url && (
                        <p className="mt-2 text-sm text-slate-500 italic">Marque termine, sans fichier joint.</p>
                    )}
                </div>
            ))}
        </div>
    );
}

export default function DevoirsIndex({ auth, devoirs, modules, groups, filters }) {
    const [searchFilter, setSearchFilter] = useState(filters?.search || '');
    const [moduleFilter, setModuleFilter] = useState(filters?.module_id || '');
    const [groupFilter, setGroupFilter] = useState(filters?.group_id || '');
    const [expanded, setExpanded] = useState({});
    const [showStudents, setShowStudents] = useState({});
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [viewerFile, setViewerFile] = useState(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            router.get(
                route('devoirs.index'),
                { search: searchFilter, module_id: moduleFilter, group_id: groupFilter },
                { preserveState: true, replace: true },
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [searchFilter, moduleFilter, groupFilter]);

    const clearFilters = () => {
        setSearchFilter('');
        setModuleFilter('');
        setGroupFilter('');
    };

    const hasFilters = searchFilter || moduleFilter || groupFilter;
    const toggleExpand = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }));
    const toggleStudents = (id) => setShowStudents((p) => ({ ...p, [id]: !p[id] }));
    const devoirsList = devoirs.data || devoirs;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Devoirs</h1>
                        <p className="text-sm text-slate-500 mt-0.5">{devoirsList.length} devoir{devoirsList.length > 1 ? 's' : ''}</p>
                    </div>
                    {auth.user.role !== 'admin' && (
                        <Link href={route('devoirs.create')} className="btn-primary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Nouveau devoir
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Devoirs" />

            {/* Filters */}
            <div className="card p-4 sm:p-5 mb-6">
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Rechercher par titre..."
                            value={searchFilter}
                            onChange={(e) => setSearchFilter(e.target.value)}
                            className="field pl-10"
                        />
                    </div>
                    <SelectInput options={modules.map((m) => ({ value: m.id, label: m.name }))} value={moduleFilter} onChange={setModuleFilter} placeholder="Tous les modules" />
                    <SelectInput options={groups.map((g) => ({ value: g.id, label: g.name }))} value={groupFilter} onChange={setGroupFilter} placeholder="Tous les groupes" />
                </div>

                {hasFilters && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-surface-200 pt-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Filtres :</span>
                        {searchFilter && (
                            <span className="badge-neutral">"{searchFilter}"
                                <button onClick={() => setSearchFilter('')} className="ml-1 text-slate-400 hover:text-slate-900">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </span>
                        )}
                        {moduleFilter && (
                            <span className="badge-primary">{modules.find((m) => String(m.id) === String(moduleFilter))?.name || 'Module'}
                                <button onClick={() => setModuleFilter('')} className="ml-1 text-primary-400 hover:text-primary-700">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </span>
                        )}
                        {groupFilter && (
                            <span className="badge-success">{groups.find((g) => String(g.id) === String(groupFilter))?.name || 'Groupe'}
                                <button onClick={() => setGroupFilter('')} className="ml-1 text-success-400 hover:text-success-700">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </span>
                        )}
                        <button onClick={clearFilters} className="ml-1 text-sm font-semibold text-slate-500 hover:text-primary-600 transition-colors">
                            Effacer tout
                        </button>
                    </div>
                )}
            </div>

            {/* List — Grouped by Module then Group */}
            {devoirsList.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun devoir trouve.</p>
                    {auth.user.role !== 'admin' && (
                        <Link href={route('devoirs.create')} className="text-primary-600 hover:text-primary-700 text-sm font-semibold mt-2 inline-block">
                            Creer le premier devoir
                        </Link>
                    )}
                </div>
            ) : (() => {
                /* Build grouped structure: { moduleName: { groupName: [devoirs] } } */
                const grouped = {};
                devoirsList.forEach((d) => {
                    const modName = d.module?.name || 'Sans module';
                    const grpName = d.group?.name || 'Sans groupe';
                    if (!grouped[modName]) grouped[modName] = {};
                    if (!grouped[modName][grpName]) grouped[modName][grpName] = [];
                    grouped[modName][grpName].push(d);
                });

                const moduleColors = [
                    { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', accent: 'bg-blue-600', badge: 'bg-blue-100 text-blue-700' },
                    { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', accent: 'bg-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
                    { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', accent: 'bg-purple-600', badge: 'bg-purple-100 text-purple-700' },
                    { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', accent: 'bg-amber-600', badge: 'bg-amber-100 text-amber-700' },
                    { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', accent: 'bg-rose-600', badge: 'bg-rose-100 text-rose-700' },
                    { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', accent: 'bg-cyan-600', badge: 'bg-cyan-100 text-cyan-700' },
                ];

                return (
                    <div className="space-y-8">
                        {Object.entries(grouped).map(([moduleName, groups], modIdx) => {
                            const colors = moduleColors[modIdx % moduleColors.length];
                            const totalDevoirs = Object.values(groups).flat().length;

                            return (
                                <div key={moduleName}>
                                    {/* Module Header */}
                                    <div className={`flex items-center gap-3 mb-4 px-1`}>
                                        <div className={`w-1.5 h-8 rounded-full ${colors.accent}`} />
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <h2 className="text-lg font-bold text-slate-900 truncate">{moduleName}</h2>
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge}`}>
                                                {totalDevoirs} devoir{totalDevoirs > 1 ? 's' : ''}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Groups inside this module */}
                                    <div className="space-y-5 pl-4 border-l-2 border-surface-200 ml-[2px]">
                                        {Object.entries(groups).map(([groupName, devoirsInGroup]) => (
                                            <div key={groupName}>
                                                {/* Group sub-header */}
                                                <div className="flex items-center gap-2 mb-3 -ml-[17px]">
                                                    <div className={`w-3 h-3 rounded-full ${colors.accent} ring-4 ring-white`} />
                                                    <span className="text-sm font-semibold text-slate-600">{groupName}</span>
                                                    <span className="text-xs text-slate-400">({devoirsInGroup.length})</span>
                                                </div>

                                                {/* Devoirs cards */}
                                                <div className="space-y-3">
                                                    {devoirsInGroup.map((d) => {
                                                        const hasAttachments = d.attachments && d.attachments.length > 0;
                                                        const isOpen = !!expanded[d.id];
                                                        const showStu = !!showStudents[d.id];

                                                        return (
                                                            <div key={d.id} className="card-hover overflow-hidden">
                                                                <div className="p-5 grid gap-5 lg:grid-cols-[1fr_auto]">
                                                                    <div className="min-w-0">
                                                                        <div className="flex items-baseline gap-3">
                                                                            <h3 className="text-base font-bold text-slate-900">{d.title}</h3>
                                                                            {d.is_approaching && !d.is_overdue && (
                                                                                <span className="badge-warning">échéance imminente</span>
                                                                            )}
                                                                        </div>

                                                                        {d.description && (
                                                                            <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm leading-relaxed text-slate-500">{d.description}</p>
                                                                        )}

                                                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                                                            <Deadline devoir={d} />
                                                                        </div>

                                                                        <div className="mt-3 flex flex-wrap items-center gap-4">
                                                                            {hasAttachments && (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => toggleExpand(d.id)}
                                                                                    className={`text-sm font-semibold transition-colors ${isOpen ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600'}`}
                                                                                >
                                                                                    {d.attachments.length} piece(s) jointe(s) {isOpen ? '-' : '+'}
                                                                                </button>
                                                                            )}
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => toggleStudents(d.id)}
                                                                                className={`text-sm font-semibold transition-colors ${showStu ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600'}`}
                                                                            >
                                                                                Soumissions ({d.completions_count ?? 0}) {showStu ? '-' : '+'}
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-start justify-between gap-8 lg:flex-col lg:items-end lg:justify-start">
                                                                        <Completion completed={d.completions_count ?? 0} total={d.students_in_group ?? 0} />
                                                                        <div className="flex items-center gap-3 lg:mt-auto">
                                                                            {auth.user.role !== 'admin' && (
                                                                                <Link href={route('devoirs.edit', d.id)} className="btn-secondary btn-sm">
                                                                                    Modifier
                                                                                </Link>
                                                                            )}
                                                                            <button onClick={() => setConfirmDelete(d.id)} className="btn-danger btn-sm">
                                                                                Supprimer
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {isOpen && hasAttachments && (
                                                                    <div className="border-t border-surface-200 px-6 py-5 bg-surface-50">
                                                                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Pieces jointes</p>
                                                                        <AttachmentList attachments={d.attachments} readOnly />
                                                                    </div>
                                                                )}

                                                                {showStu && (
                                                                    <div className="border-t border-surface-200 px-6 py-5">
                                                                        <div className="mb-4 flex items-center justify-between">
                                                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Soumissions des etudiants</p>
                                                                            <span className="text-sm font-semibold text-slate-900">
                                                                                {d.completions_count ?? 0} / {d.students_in_group ?? 0}
                                                                            </span>
                                                                        </div>
                                                                        <SubmissionsPanel completions={d.completions} onViewFile={setViewerFile} />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            })()}

            {devoirs.links && devoirsList.length > 0 && (
                <div className="mt-8">
                    <Pagination links={devoirs.links} />
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Supprimer"
                message="Supprimer ce devoir et ses pieces jointes ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(route('devoirs.destroy', confirmDelete), { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
            <FileViewerModal attachment={viewerFile} onClose={() => setViewerFile(null)} />
        </AuthenticatedLayout>
    );
}
