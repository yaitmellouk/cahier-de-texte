import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Show({ auth, professor, recent_diary_entries = [], modules = [] }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/professors" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m15 19-7-7 7-7" /></svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Détails du professeur</h1>
                </div>
            }
        >
            <Head title="Détails du professeur" />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Profile card */}
                <div className="card p-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-100 text-lg font-bold text-primary-700">
                            {professor?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">{professor?.name}</h2>
                            <p className="text-sm text-slate-500">{professor?.email}</p>
                        </div>
                    </div>
                </div>

                {/* Modules */}
                <div className="card p-6">
                    <h3 className="text-base font-semibold text-slate-900 mb-4">Modules assignés</h3>
                    {modules.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {modules.map((module) => (
                                <div key={module.id} className="rounded-lg bg-primary-50 border border-primary-100 p-4">
                                    <p className="font-semibold text-primary-800 text-sm">{module.name}</p>
                                    <p className="text-xs text-slate-600 mt-1">{module.field?.name} ({module.level?.name})</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">Aucun module assigné</p>
                    )}
                </div>

                {/* Recent diary entries */}
                <div className="card p-6">
                    <h3 className="text-base font-semibold text-slate-900 mb-4">Entrées récentes</h3>
                    {recent_diary_entries.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {recent_diary_entries.map((entry) => (
                                <div key={entry.id} className="rounded-lg bg-surface-50 border border-surface-200 p-4">
                                    <p className="font-semibold text-slate-800 text-sm">{new Date(entry.session_date).toLocaleDateString('fr-FR')}</p>
                                    <p className="text-xs text-slate-600 mt-1">{entry.module?.name} ({entry.group?.name})</p>
                                    <p className="text-xs text-slate-500 mt-2 truncate">{entry.content.slice(0, 60)}{entry.content.length > 60 ? '...' : ''}</p>
                                    <Link href={`/diary-entries/${entry.id}`} className="text-xs text-primary-600 hover:underline font-medium mt-2 inline-block">Voir</Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">Aucune entrée récente</p>
                    )}
                </div>

                {auth.user.role === 'admin' && (
                    <div className="flex justify-end gap-3">
                        <Link href={`/professors/${professor?.id}/edit`} className="btn-primary">Modifier</Link>
                        <Link href="/professors" className="btn-secondary">Retour</Link>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
