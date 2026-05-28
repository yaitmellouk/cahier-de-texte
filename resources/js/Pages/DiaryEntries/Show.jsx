import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

const formatTime = (dateTimeStr) => {
    if (!dateTimeStr) return '';
    return new Date(dateTimeStr).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
};

export default function Show({ auth, entry }) {
    const canEdit = auth.user.role === 'admin' || auth.user.id === entry.user_id;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('diary-entries.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Détails de la Séance</h1>
                </div>
            }
        >
            <Head title="Détails de la Séance" />

            <div className="max-w-3xl mx-auto space-y-6">
                {/* Informations de la séance */}
                <div className="card p-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Informations de la séance</h3>
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Module</dt>
                            <dd className="mt-1">
                                <span className="badge-primary">{entry.module?.name}</span>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Groupe</dt>
                            <dd className="mt-1">
                                <span className="badge-neutral">{entry.group?.name}</span>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Professeur</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{entry.user?.name}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Date de la séance</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900 capitalize">{formatDate(entry.session_date)}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Horaire</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900 flex items-center gap-1">
                                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {formatTime(entry.start_time)} — {formatTime(entry.end_time)}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Contenu de la séance */}
                <div className="card p-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Contenu de la séance</h3>
                    <div className="bg-surface-50 rounded-lg p-4">
                        {entry.content.split('\n').map((paragraph, index) => (
                            <p key={index} className="mb-2 text-sm text-slate-700 leading-relaxed">
                                {paragraph}
                            </p>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <Link href={route('diary-entries.index')} className="btn-secondary">
                        Retour au cahier de texte
                    </Link>
                    {canEdit && (
                        <Link href={route('diary-entries.edit', entry.id)} className="btn-primary">
                            Modifier la séance
                        </Link>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
