import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import SelectInput from '@/Components/SelectInput';

export default function Index({ auth, professors, filterType = '' }) {
    const [confirmDelete, setConfirmDelete] = useState(null);

    const handleTypeChange = (val) => {
        router.get('/professors', val ? { type: val } : {}, { preserveState: true, replace: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Professeurs</h1>
                        <p className="text-sm text-slate-500">{professors.length} professeur{professors.length > 1 ? 's' : ''}</p>
                    </div>
                    {auth.user.role === 'admin' && (
                        <Link href="/professors/create" className="btn-primary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Ajouter
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Professeurs" />

            <div className="mb-6 flex items-center gap-3">
                <SelectInput
                    options={[
                        { value: 'permanent', label: 'Permanent' },
                        { value: 'vacataire', label: 'Vacataire' },
                    ]}
                    value={filterType}
                    onChange={handleTypeChange}
                    placeholder="Tous les types"
                />
                {filterType && (
                    <button onClick={() => router.get('/professors', {}, { preserveState: true, replace: true })}
                        className="text-sm font-medium text-slate-400 hover:text-danger-500 transition">
                        Réinitialiser
                    </button>
                )}
            </div>

            {professors.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400 mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <circle cx="12" cy="8" r="3.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M5 20a7 7 0 0 1 14 0" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun professeur trouvé.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {professors.map((professor) => (
                        <div key={professor.id}
                            className="card-hover flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4"
                        >
                            <div className="flex items-center gap-4 mb-3 sm:mb-0">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100 text-sm font-bold text-primary-700">
                                    {professor.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">{professor.name}</p>
                                    <p className="text-sm text-slate-500">{professor.email}</p>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="text-center">
                                        <p className="text-xs text-slate-400 font-medium">Modules</p>
                                        <p className="text-lg font-bold text-slate-900">{professor.modules_count ?? 0}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-xs text-slate-400 font-medium">Entrées</p>
                                        <p className="text-lg font-bold text-primary-600">{professor.diary_entries_count ?? 0}</p>
                                    </div>
                                </div>

                                <span className={`badge ${
                                    professor.professor_type === 'permanent'
                                        ? 'badge-success'
                                        : 'badge-neutral'
                                }`}>
                                    {professor.professor_type || 'Non défini'}
                                </span>

                                {auth.user.role === 'admin' && (
                                    <div className="flex gap-2">
                                        <Link href={`/professors/${professor.id}`} className="btn-secondary btn-sm">
                                            Voir
                                        </Link>
                                        <Link href={`/professors/${professor.id}/edit`} className="btn-secondary btn-sm">
                                            Modifier
                                        </Link>
                                        <button onClick={() => setConfirmDelete(professor.id)} className="btn-danger btn-sm">
                                            Supprimer
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Supprimer"
                message="Êtes-vous sûr de vouloir supprimer ce professeur ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(`/professors/${confirmDelete}`, { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
