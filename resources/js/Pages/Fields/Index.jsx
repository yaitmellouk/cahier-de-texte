import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Index({ auth, fields }) {
    const [confirmDelete, setConfirmDelete] = useState(null);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Filières</h1>
                        <p className="text-sm text-slate-500">{fields.length} filière{fields.length > 1 ? 's' : ''}</p>
                    </div>
                    <Link href="/fields/create" className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Nouvelle Filière
                    </Link>
                </div>
            }
        >
            <Head title="Filières" />

            {fields.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400 mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucune filière trouvée.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fields.map(field => (
                        <div key={field.id} className="card-hover p-5 flex flex-col">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-accent-100 text-accent-700 flex items-center justify-center font-bold text-sm">
                                    {field.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">{field.name}</p>
                                </div>
                            </div>

                            {field.description && (
                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{field.description}</p>
                            )}

                            <div className="bg-surface-50 rounded-lg p-3 space-y-2 mb-4 flex-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Groupes</span>
                                    <span className="font-medium text-slate-700">{field.groups?.length || 0}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Modules</span>
                                    <span className="font-medium text-slate-700">{field.modules?.length || 0}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-surface-200">
                                <Link href={`/fields/${field.id}`} className="btn-secondary btn-sm flex-1 justify-center">
                                    Voir
                                </Link>
                                <Link href={`/fields/${field.id}/edit`} className="btn-secondary btn-sm flex-1 justify-center">
                                    Modifier
                                </Link>
                                <button onClick={() => setConfirmDelete(field.id)} className="btn-danger btn-sm flex-1 justify-center">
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
                message="Êtes-vous sûr de vouloir supprimer cette filière ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(`/fields/${confirmDelete}`, { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
