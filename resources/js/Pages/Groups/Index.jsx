import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import SelectInput from '@/Components/SelectInput';

export default function Index({ auth, groups, fields = [], levels = [], filterField = '', filterLevel = '' }) {
    const [confirmDelete, setConfirmDelete] = useState(null);

    const handleFilterChange = (name, value) => {
        const params = new URLSearchParams(window.location.search);
        params.set(name, value);
        if (!value) params.delete(name);
        window.location.search = params.toString();
    };

    const clearFilters = () => window.location.href = window.location.pathname;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Groupes</h1>
                        <p className="text-sm text-slate-500">{groups.length} groupe{groups.length > 1 ? 's' : ''}</p>
                    </div>
                    <Link href="/groups/create" className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Nouveau Groupe
                    </Link>
                </div>
            }
        >
            <Head title="Groupes" />

            {/* Filters */}
            <div className="mb-6 flex flex-wrap items-center gap-3">
                <SelectInput
                    options={fields.map(f => ({ value: f.id, label: f.name }))}
                    value={filterField}
                    onChange={(val) => handleFilterChange('field_id', val)}
                    placeholder="Toutes les filières"
                    className="w-48"
                />
                <SelectInput
                    options={levels.map(l => ({ value: l.id, label: l.name }))}
                    value={filterLevel}
                    onChange={(val) => handleFilterChange('level_id', val)}
                    placeholder="Tous les niveaux"
                    className="w-48"
                />
                {(filterField || filterLevel) && (
                    <button onClick={clearFilters} className="text-sm font-medium text-slate-400 hover:text-danger-500 transition">
                        Réinitialiser
                    </button>
                )}
            </div>

            {groups.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400 mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun groupe trouvé.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {groups.map(group => (
                        <div key={group.id} className="card-hover p-5 flex flex-col">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
                                    {group.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">{group.name}</p>
                                    <p className="text-xs text-slate-400">{group.students_count ?? 0} étudiant{(group.students_count ?? 0) > 1 ? 's' : ''}</p>
                                </div>
                            </div>

                            <div className="bg-surface-50 rounded-lg p-3 space-y-2 mb-4 flex-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Filière</span>
                                    <span className="font-medium text-slate-700">{group.field?.name || '—'}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Niveau</span>
                                    <span className="font-medium text-slate-700">{group.level?.name || '—'}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-surface-200">
                                <Link href={`/groups/${group.id}`} className="btn-secondary btn-sm flex-1 justify-center">
                                    Voir
                                </Link>
                                <Link href={`/groups/${group.id}/edit`} className="btn-secondary btn-sm flex-1 justify-center">
                                    Modifier
                                </Link>
                                <button onClick={() => setConfirmDelete(group.id)} className="btn-danger btn-sm flex-1 justify-center">
                                    Supprimer
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Supprimer"
                message="Êtes-vous sûr de vouloir supprimer ce groupe ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(`/groups/${confirmDelete}`, { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
