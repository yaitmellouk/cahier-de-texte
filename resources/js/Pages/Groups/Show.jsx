import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Show({ auth, group }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/groups" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Détails du Groupe</h1>
                </div>
            }
        >
            <Head title="Détails du Groupe" />

            <div className="space-y-6 max-w-4xl">
                {/* Group Information */}
                <div className="card p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Informations du Groupe</h2>
                    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
                        <div>
                            <dt className="text-sm text-slate-500">Nom</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{group?.name}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-slate-500">Filière</dt>
                            <dd className="mt-1 text-sm text-slate-900">
                                <Link href={`/fields/${group?.field?.id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                                    {group?.field?.name}
                                </Link>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm text-slate-500">Niveau</dt>
                            <dd className="mt-1 text-sm text-slate-900">
                                <Link href={`/levels/${group?.level?.id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                                    {group?.level?.name}
                                </Link>
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Diary Entries */}
                <div className="card p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Cahier de texte</h2>
                    {group?.diary_entries && group.diary_entries.length > 0 ? (
                        <ul className="divide-y divide-surface-200">
                            {group.diary_entries.map((entry) => (
                                <li key={entry.id} className="py-3">
                                    <Link href={`/diary-entries/${entry.id}`} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                                        {new Date(entry?.session_date).toLocaleDateString()} - {entry?.module?.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-500">Aucune entrée pour le moment.</p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <Link href={`/groups/${group?.id}/edit`} className="btn-primary">Modifier</Link>
                    <Link href="/groups" className="btn-secondary">Retour aux Groupes</Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
