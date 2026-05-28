import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList } from '@/Components/AttachmentUpload';
import Pagination from '@/Components/Pagination';
import ConfirmModal from '@/Components/ConfirmModal';
import SelectInput from '@/Components/SelectInput';

const formatDate = (d) => d
    ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

export default function LeconsIndex({ auth, lecons, modules, groups, filters }) {
    const [searchFilter, setSearchFilter] = useState(filters?.search || '');
    const [moduleFilter, setModuleFilter] = useState(filters?.module_id || '');
    const [groupFilter,  setGroupFilter]  = useState(filters?.group_id  || '');
    const [expanded,     setExpanded]     = useState({});
    const [confirmDelete, setConfirmDelete] = useState(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            router.get(
                route('lecons.index'),
                { search: searchFilter, module_id: moduleFilter, group_id: groupFilter },
                { preserveState: true, replace: true }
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

    const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
    const leconsList = lecons.data || lecons;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Lecons</h1>
                        <p className="text-sm text-slate-500 mt-0.5">{leconsList.length} lecon{leconsList.length > 1 ? 's' : ''}</p>
                    </div>
                    {auth.user.role !== 'admin' && (
                        <Link href={route('lecons.create')} className="btn-primary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Nouvelle Lecon
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Lecons" />

            {/* Filters */}
            <div className="card p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Rechercher par titre..."
                            value={searchFilter}
                            onChange={(e) => setSearchFilter(e.target.value)}
                            className="field pl-10"
                        />
                    </div>
                    <SelectInput
                        options={modules.map(m => ({ value: m.id, label: m.name }))}
                        value={moduleFilter}
                        onChange={(val) => setModuleFilter(val)}
                        placeholder="Tous les modules"
                    />
                    <SelectInput
                        options={groups.map(g => ({ value: g.id, label: g.name }))}
                        value={groupFilter}
                        onChange={(val) => setGroupFilter(val)}
                        placeholder="Tous les groupes"
                    />
                </div>

                {hasFilters && (
                    <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t border-surface-200">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filtres actifs :</span>
                        {searchFilter && (
                            <span className="badge-neutral">
                                "{searchFilter}"
                                <button onClick={() => setSearchFilter('')} className="ml-1 text-slate-400 hover:text-slate-900">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </span>
                        )}
                        {moduleFilter && (
                            <span className="badge-primary">
                                {modules.find(m => m.id == moduleFilter)?.name || 'Module'}
                                <button onClick={() => setModuleFilter('')} className="ml-1 text-primary-400 hover:text-primary-700">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </span>
                        )}
                        {groupFilter && (
                            <span className="badge-success">
                                {groups.find(g => g.id == groupFilter)?.name || 'Groupe'}
                                <button onClick={() => setGroupFilter('')} className="ml-1 text-success-400 hover:text-success-700">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </span>
                        )}
                        <button onClick={clearFilters} className="text-sm font-medium text-slate-500 hover:text-primary-600 ml-2 transition-colors">
                            Effacer tout
                        </button>
                    </div>
                )}
            </div>

            {leconsList.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <p className="font-medium text-slate-500 mb-2">Aucune lecon trouvee.</p>
                    {auth.user.role !== 'admin' && (
                        <Link href={route('lecons.create')} className="text-primary-600 hover:text-primary-700 font-semibold text-sm mt-2 block">
                            Publier la premiere lecon
                        </Link>
                    )}
                </div>
            ) : (() => {
                /* Build grouped structure: { moduleName: { chapterName: [lecons] } } */
                const grouped = {};
                leconsList.forEach((l) => {
                    const modName = l.module?.name || 'Sans module';
                    const chapName = l.chapter || 'Sans chapitre';
                    if (!grouped[modName]) grouped[modName] = {};
                    if (!grouped[modName][chapName]) grouped[modName][chapName] = [];
                    grouped[modName][chapName].push(l);
                });

                const moduleColors = [
                    { accent: 'bg-blue-600', badge: 'bg-blue-100 text-blue-700', chapBg: 'bg-blue-50', chapBorder: 'border-blue-200', chapText: 'text-blue-700' },
                    { accent: 'bg-emerald-600', badge: 'bg-emerald-100 text-emerald-700', chapBg: 'bg-emerald-50', chapBorder: 'border-emerald-200', chapText: 'text-emerald-700' },
                    { accent: 'bg-purple-600', badge: 'bg-purple-100 text-purple-700', chapBg: 'bg-purple-50', chapBorder: 'border-purple-200', chapText: 'text-purple-700' },
                    { accent: 'bg-amber-600', badge: 'bg-amber-100 text-amber-700', chapBg: 'bg-amber-50', chapBorder: 'border-amber-200', chapText: 'text-amber-700' },
                    { accent: 'bg-rose-600', badge: 'bg-rose-100 text-rose-700', chapBg: 'bg-rose-50', chapBorder: 'border-rose-200', chapText: 'text-rose-700' },
                    { accent: 'bg-cyan-600', badge: 'bg-cyan-100 text-cyan-700', chapBg: 'bg-cyan-50', chapBorder: 'border-cyan-200', chapText: 'text-cyan-700' },
                ];

                return (
                    <div className="space-y-8">
                        {Object.entries(grouped).map(([moduleName, chapters], modIdx) => {
                            const colors = moduleColors[modIdx % moduleColors.length];
                            const totalLecons = Object.values(chapters).flat().length;
                            const totalChapters = Object.keys(chapters).length;

                            return (
                                <div key={moduleName}>
                                    {/* Module Header */}
                                    <div className="flex items-center gap-3 mb-4 px-1">
                                        <div className={`w-1.5 h-8 rounded-full ${colors.accent}`} />
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <svg className="w-5 h-5 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                            </svg>
                                            <h2 className="text-lg font-bold text-slate-900 truncate">{moduleName}</h2>
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge}`}>
                                                {totalLecons} leçon{totalLecons > 1 ? 's' : ''}
                                            </span>
                                            <span className="text-xs text-slate-400">
                                                {totalChapters} chapitre{totalChapters > 1 ? 's' : ''}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Chapters inside this module */}
                                    <div className="space-y-5 pl-4 border-l-2 border-surface-200 ml-[2px]">
                                        {Object.entries(chapters).map(([chapterName, leconsInChapter], chapIdx) => (
                                            <div key={chapterName}>
                                                {/* Chapter sub-header */}
                                                <div className="flex items-center gap-2 mb-3 -ml-[17px]">
                                                    <div className={`w-3 h-3 rounded-full ${colors.accent} ring-4 ring-white`} />
                                                    <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${colors.chapBg} border ${colors.chapBorder}`}>
                                                        <svg className={`w-4 h-4 ${colors.chapText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        <span className={`text-sm font-semibold ${colors.chapText}`}>{chapterName}</span>
                                                    </div>
                                                    <span className="text-xs text-slate-400">({leconsInChapter.length} leçon{leconsInChapter.length > 1 ? 's' : ''})</span>
                                                </div>

                                                {/* Lecons cards */}
                                                <div className="space-y-3">
                                                    {leconsInChapter.map((l) => {
                                                        const hasAttachments = l.attachments && l.attachments.length > 0;
                                                        const isOpen = !!expanded[l.id];

                                                        return (
                                                            <div key={l.id} className="card-hover overflow-hidden">
                                                                <div className="p-5 flex items-start justify-between gap-5">
                                                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colors.chapBg} border ${colors.chapBorder}`}>
                                                                            <svg className={`w-5 h-5 ${colors.chapText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                                                            </svg>
                                                                        </div>
                                                                        <div className="min-w-0 flex-1">
                                                                            <h3 className="text-base font-bold text-slate-900">{l.title}</h3>
                                                                            <p className="text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">{l.content}</p>

                                                                            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm">
                                                                                <span className="badge-success">{l.group?.name}</span>
                                                                                <span className="text-slate-400 font-medium">{formatDate(l.created_at)}</span>

                                                                                {hasAttachments && (
                                                                                    <>
                                                                                        <div className="w-px h-5 bg-surface-200 hidden sm:block"></div>
                                                                                        <button type="button" onClick={() => toggleExpand(l.id)}
                                                                                            className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors ${isOpen ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600'}`}>
                                                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                                                            </svg>
                                                                                            {l.attachments.length} fichier(s)
                                                                                        </button>
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex flex-col gap-2 flex-shrink-0">
                                                                        {auth.user.role !== 'admin' && (
                                                                            <Link href={route('lecons.edit', l.id)} className="btn-secondary btn-sm">
                                                                                Modifier
                                                                            </Link>
                                                                        )}
                                                                        <button onClick={() => setConfirmDelete(l.id)} className="btn-danger btn-sm">
                                                                            Supprimer
                                                                        </button>
                                                                    </div>
                                                                </div>

                                                                {/* Attachments panel */}
                                                                {isOpen && hasAttachments && (
                                                                    <div className="border-t border-surface-200 px-6 py-5 bg-surface-50">
                                                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Pieces jointes</p>
                                                                        <AttachmentList attachments={l.attachments} readOnly />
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

            {lecons.links && leconsList.length > 0 && (
                <div className="mt-6">
                    <Pagination links={lecons.links} />
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Supprimer"
                message="Supprimer cette lecon et ses pieces jointes ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(route('lecons.destroy', confirmDelete), { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
