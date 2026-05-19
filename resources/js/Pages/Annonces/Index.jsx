import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

export default function AnnoncesIndex({ auth, annonces, groups }) {
    const [confirmDelete, setConfirmDelete] = useState(null);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Annonces</h1>
                        <p className="text-sm text-slate-500 mt-0.5">{annonces.length} annonce{annonces.length > 1 ? 's' : ''}</p>
                    </div>
                    <Link href={route('annonces.create')} className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Nouvelle Annonce
                    </Link>
                </div>
            }
        >
            <Head title="Annonces" />

            {annonces.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucune annonce.</p>
                    <Link href={route('annonces.create')} className="text-primary-600 hover:text-primary-700 text-sm font-semibold mt-2 inline-block">
                        Publier la premiere annonce
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {annonces.map(a => (
                        <div key={a.id} className="card-hover p-6 flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4 min-w-0 flex-1">
                                <div className="w-11 h-11 rounded-xl bg-accent-50 flex items-center justify-center flex-shrink-0 border border-accent-100">
                                    <svg className="w-5 h-5 text-accent-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                                    </svg>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-bold text-slate-900">{a.title}</p>
                                    <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{a.content}</p>
                                    <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-400">
                                        {a.group
                                            ? <span className="badge-primary">{a.group.name}</span>
                                            : <span className="badge-success">Tous les groupes</span>
                                        }
                                        <span>·</span>
                                        <span>{formatDate(a.created_at)}</span>
                                        <span>·</span>
                                        <span>{a.author?.name}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <Link href={route('annonces.edit', a.id)} className="btn-secondary btn-sm">
                                    Modifier
                                </Link>
                                <button onClick={() => setConfirmDelete(a.id)} className="btn-danger btn-sm">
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
                message="Etes-vous sur de vouloir supprimer cette annonce ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(route('annonces.destroy', confirmDelete), { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
