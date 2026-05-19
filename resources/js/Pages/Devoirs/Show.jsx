import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList, AttachmentVideoPreview } from '@/Components/AttachmentUpload';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
const formatDateTime = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function DevoirShow({ auth, devoir }) {
    const nonVideoAtts = devoir.attachments?.filter(a => a.type !== 'video') || [];
    const videoAtts = devoir.attachments?.filter(a => a.type === 'video') || [];

    const statusBadge = () => {
        if (devoir.is_completed) return <span className="badge-success">Complete</span>;
        if (devoir.is_overdue) return <span className="badge-danger">En retard</span>;
        if (devoir.is_approaching) return <span className="badge-warning">Deadline proche</span>;
        return <span className="badge-primary">En attente</span>;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href={route('devoirs.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">{devoir.title}</h1>
                            <p className="text-sm text-slate-500 mt-0.5">
                                {devoir.module?.name} -- {devoir.group?.name}
                            </p>
                        </div>
                    </div>
                    {statusBadge()}
                </div>
            }
        >
            <Head title={devoir.title} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Details Card */}
                <div className="card p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Module</p>
                            <p className="text-sm font-medium text-slate-900">{devoir.module?.name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Groupe</p>
                            <p className="text-sm font-medium text-slate-900">{devoir.group?.name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Deadline</p>
                            <p className="text-sm font-medium text-slate-900">{formatDateTime(devoir.deadline)}</p>
                        </div>
                    </div>

                    {devoir.description && (
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Description</p>
                            <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">{devoir.description}</p>
                        </div>
                    )}
                </div>

                {/* Attachments */}
                {(videoAtts.length > 0 || nonVideoAtts.length > 0) && (
                    <div className="card p-6">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Pieces jointes</h3>
                        {videoAtts.length > 0 && <AttachmentVideoPreview attachments={videoAtts} />}
                        {nonVideoAtts.length > 0 && <AttachmentList attachments={nonVideoAtts} readOnly />}
                    </div>
                )}

                {/* Submissions (professor/admin view) */}
                {devoir.completions && devoir.completions.length > 0 && (
                    <div className="card p-6">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                            Soumissions ({devoir.completions.length})
                        </h3>
                        <div className="space-y-3">
                            {devoir.completions.map(c => (
                                <div key={c.id} className="border border-surface-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-semibold text-sm text-slate-900">{c.student?.name}</span>
                                        <span className="text-xs text-slate-400">{formatDateTime(c.completed_at)}</span>
                                    </div>
                                    {c.submission_text && (
                                        <p className="text-sm text-slate-600 whitespace-pre-wrap">{c.submission_text}</p>
                                    )}
                                    {c.submission_file && (
                                        <a href={`/storage/${c.submission_file}`} target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 mt-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                            </svg>
                                            {c.submission_file_name || 'Fichier soumis'}
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex gap-3">
                    <Link href={route('devoirs.index')} className="btn-secondary">
                        Retour aux devoirs
                    </Link>
                    {auth.user.role !== 'student' && (
                        <Link href={route('devoirs.edit', devoir.id)} className="btn-primary">
                            Modifier
                        </Link>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
