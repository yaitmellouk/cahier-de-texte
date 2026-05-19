import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
const formatDateTime = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function StudentShow({ auth, student }) {
    return (
        <AuthenticatedLayout

            header={<h2 className="text-xl font-bold text-slate-900">Profil Etudiant</h2>}
        >
            <Head title={student.name} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Student Info */}
                <div className="card p-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-xl font-bold">
                            {student.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">{student.name}</h3>
                            <p className="text-sm text-slate-500">{student.email}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Groupe</p>
                            <p className="text-sm font-medium text-slate-900">{student.group?.name || '--'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Filiere</p>
                            <p className="text-sm font-medium text-slate-900">{student.group?.field?.name || '--'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Niveau</p>
                            <p className="text-sm font-medium text-slate-900">{student.group?.level?.name || '--'}</p>
                        </div>
                    </div>
                </div>

                {/* Devoir Completions */}
                <div className="card p-6">
                    <h3 className="text-sm font-bold text-slate-700 mb-4">
                        Devoirs soumis ({student.devoir_completions?.length || 0})
                    </h3>
                    {(!student.devoir_completions || student.devoir_completions.length === 0) ? (
                        <p className="text-slate-400 text-sm text-center py-4">Aucun devoir soumis.</p>
                    ) : (
                        <div className="space-y-3">
                            {student.devoir_completions.map(c => (
                                <div key={c.id} className="border border-surface-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-semibold text-sm text-slate-900">{c.devoir?.title || 'Devoir'}</span>
                                        <span className="text-xs text-slate-400">{formatDateTime(c.completed_at)}</span>
                                    </div>
                                    {c.submission_text && (
                                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">{c.submission_text}</p>
                                    )}
                                    {c.submission_file && (
                                        <a href={`/storage/${c.submission_file}`} target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm text-primary-600 hover:underline mt-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                            {c.submission_file_name || 'Fichier'}
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <Link href={route('students.index')} className="btn-secondary inline-block">
                    Retour a la liste
                </Link>
            </div>
        </AuthenticatedLayout>
    );
}
