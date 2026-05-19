import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SelectInput from '@/Components/SelectInput';

export default function Index({ auth, modules, fields = [], levels = [], professors = [], filterField = '', filterLevel = '', filterProfessor = '', canCreate = true, canEdit = true, canDelete = true }) {
    const clearFilters = () => window.location.href = window.location.pathname;
    const hasFilters = filterField || filterLevel || filterProfessor;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Modules</h1>
                        <p className="text-sm text-slate-500">{modules.length} module{modules.length > 1 ? 's' : ''}</p>
                    </div>
                    {canCreate && (
                        <Link href={route('modules.create')} className="btn-primary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Nouveau Module
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Modules" />

            <div className="mb-6 flex flex-wrap items-center gap-3">
                <SelectInput
                    options={fields.map(f => ({ value: f.id, label: f.name }))}
                    value={filterField}
                    onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('field_id', val) : p.delete('field_id'); window.location.search = p.toString(); }}
                    placeholder="Toutes les filières"
                    className="w-48"
                />
                <SelectInput
                    options={levels.map(l => ({ value: l.id, label: l.name }))}
                    value={filterLevel}
                    onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('level_id', val) : p.delete('level_id'); window.location.search = p.toString(); }}
                    placeholder="Tous les niveaux"
                    className="w-48"
                />
                <SelectInput
                    options={professors.map(p => ({ value: p.id, label: p.name }))}
                    value={filterProfessor}
                    onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('professor_id', val) : p.delete('professor_id'); window.location.search = p.toString(); }}
                    placeholder="Tous les professeurs"
                    className="w-52"
                />
                {hasFilters && (
                    <button onClick={clearFilters} className="text-sm font-medium text-slate-400 hover:text-danger-500 transition">
                        Réinitialiser
                    </button>
                )}
            </div>

            {modules.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400 mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8-4 8 4-8 4-8-4Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M4 12l8 4 8-4M4 17l8 4 8-4" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun module trouvé.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {modules.map((mod) => (
                        <div key={mod.id} className="card-hover p-5 flex flex-col">
                            <div className="mb-4">
                                <h3 className="text-base font-semibold text-slate-900">{mod.name}</h3>
                                <p className="text-sm text-slate-500 mt-1">
                                    {mod.field?.name} — {mod.level?.name}
                                </p>
                            </div>

                            <div className="bg-surface-50 rounded-lg p-4 space-y-2 mb-4 flex-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Filière</span>
                                    <span className="font-medium text-slate-700">{mod.field?.name}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Niveau</span>
                                    <span className="font-medium text-slate-700">{mod.level?.name}</span>
                                </div>
                                <div className="pt-2 mt-2 border-t border-surface-200">
                                    <p className="text-xs text-slate-400 font-medium mb-2">Professeurs</p>
                                    {mod.professors && mod.professors.length > 0 ? (
                                        <div className="flex flex-wrap gap-1.5">
                                            {mod.professors.map(p => (
                                                <span key={p.id} className="badge badge-primary">
                                                    {p.name}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-xs text-slate-400 italic">Non assigné</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-surface-200">
                                {canEdit && (
                                    <Link href={route('modules.edit', mod.id)} className="btn-secondary btn-sm flex-1 justify-center">
                                        Modifier
                                    </Link>
                                )}
                                {canDelete && (
                                    <Link href={route('modules.destroy', mod.id)} method="delete" as="button" className="btn-danger btn-sm flex-1 justify-center">
                                        Supprimer
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AuthenticatedLayout>
    );
}
