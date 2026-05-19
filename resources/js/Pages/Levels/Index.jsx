import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Index({ auth, levels }) {
    const [confirmDelete, setConfirmDelete] = useState(null);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Niveaux</h1>
                        <p className="text-sm text-slate-500">{levels.length} niveau{levels.length > 1 ? 'x' : ''}</p>
                    </div>
                    <Link href="/levels/create" className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Nouveau Niveau
                    </Link>
                </div>
            }
        >
            <Head title="Niveaux" />

            {levels.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400 mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun niveau trouvé.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {levels.map(level => (
                        <div key={level.id} className="card-hover p-5 flex flex-col">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
                                    {level.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">{level.name}</p>
                                </div>
                            </div>

                            {level.description && (
                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{level.description}</p>
                            )}

                            <div className="bg-surface-50 rounded-lg p-3 space-y-2 mb-4 flex-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Groupes</span>
                                    <span className="font-medium text-slate-700">{level.groups?.length || 0}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Modules</span>
                                    <span className="font-medium text-slate-700">{level.modules?.length || 0}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-surface-200">
                                <Link href={`/levels/${level.id}`} className="btn-secondary btn-sm flex-1 justify-center">
                                    Voir
                                </Link>
                                <Link href={`/levels/${level.id}/edit`} className="btn-secondary btn-sm flex-1 justify-center">
                                    Modifier
                                </Link>
                                <button onClick={() => setConfirmDelete(level.id)} className="btn-danger btn-sm flex-1 justify-center">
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
                message="Êtes-vous sûr de vouloir supprimer ce niveau ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(`/levels/${confirmDelete}`, { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
