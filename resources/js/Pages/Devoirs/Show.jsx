import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList, AttachmentVideoPreview } from '@/Components/AttachmentUpload';
import FileViewerModal from '@/Components/FileViewerModal';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
const formatDateTime = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

function GradeForm({ completion, maxGrade }) {
    const [editing, setEditing] = useState(!completion.graded_at);
    const { data, setData, post, processing, errors } = useForm({
        grade: completion.grade ?? '',
        feedback: completion.feedback ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('devoirs.grade', completion.id), {
            onSuccess: () => setEditing(false),
        });
    };

    if (!editing && completion.graded_at) {
        return (
            <div className="mt-3 p-3 rounded-lg bg-surface-50 border border-surface-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                            <span className="text-lg font-bold text-slate-900">{completion.grade}</span>
                            <span className="text-sm text-slate-400">/ {maxGrade}</span>
                        </div>
                        {completion.grade !== null && (
                            <div className={`h-2 w-16 rounded-full overflow-hidden bg-slate-200`}>
                                <div
                                    className={`h-full rounded-full transition-all ${
                                        (completion.grade / maxGrade) >= 0.5 ? 'bg-success-500' : 'bg-danger-500'
                                    }`}
                                    style={{ width: `${Math.min(100, (completion.grade / maxGrade) * 100)}%` }}
                                />
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                        Modifier
                    </button>
                </div>
                {completion.feedback && (
                    <p className="mt-2 text-sm text-slate-600 italic">{completion.feedback}</p>
                )}
            </div>
        );
    }

    return (
        <form onSubmit={submit} className="mt-3 p-3 rounded-lg bg-surface-50 border border-surface-200">
            <div className="flex items-end gap-3">
                <div className="flex-shrink-0">
                    <label className="text-xs font-semibold text-slate-500">Note</label>
                    <div className="flex items-center gap-1 mt-1">
                        <input
                            type="number"
                            min="0"
                            max={maxGrade}
                            step="0.25"
                            value={data.grade}
                            onChange={e => setData('grade', e.target.value)}
                            className="field w-20 text-center text-sm"
                            placeholder="0"
                            required
                        />
                        <span className="text-sm text-slate-400">/ {maxGrade}</span>
                    </div>
                    {errors.grade && <p className="text-xs text-danger-600 mt-0.5">{errors.grade}</p>}
                </div>
                <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-500">Commentaire (optionnel)</label>
                    <input
                        type="text"
                        value={data.feedback}
                        onChange={e => setData('feedback', e.target.value)}
                        className="field w-full mt-1 text-sm"
                        placeholder="Bon travail, attention aux..."
                    />
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    <button type="submit" disabled={processing} className="btn-primary text-sm py-2">
                        {processing ? '...' : 'Noter'}
                    </button>
                    {completion.graded_at && (
                        <button type="button" onClick={() => setEditing(false)} className="btn-secondary text-sm py-2">
                            Annuler
                        </button>
                    )}
                </div>
            </div>
        </form>
    );
}

export default function DevoirShow({ auth, devoir }) {
    const nonVideoAtts = devoir.attachments?.filter(a => a.type !== 'video') || [];
    const videoAtts = devoir.attachments?.filter(a => a.type === 'video') || [];
    const maxGrade = devoir.max_grade ?? 20;
    const isProfOrAdmin = auth.user.role !== 'student';
    const [viewerFile, setViewerFile] = useState(null);

    const statusBadge = () => {
        if (devoir.is_completed) return <span className="badge-success">Complété</span>;
        if (devoir.is_overdue) return <span className="badge-danger">En retard</span>;
        if (devoir.is_approaching) return <span className="badge-warning">Deadline proche</span>;
        return <span className="badge-primary">En attente</span>;
    };

    // Stats
    const totalSubmissions = devoir.completions?.length || 0;
    const gradedCount = devoir.completions?.filter(c => c.graded_at).length || 0;
    const avgGrade = gradedCount > 0
        ? (devoir.completions.filter(c => c.graded_at).reduce((sum, c) => sum + parseFloat(c.grade), 0) / gradedCount).toFixed(1)
        : null;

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
                                {devoir.module?.name} — {devoir.group?.name}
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
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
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
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Barème</p>
                            <p className="text-sm font-medium text-slate-900">/ {maxGrade}</p>
                        </div>
                    </div>

                    {devoir.description && (
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Description</p>
                            <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">{devoir.description}</p>
                        </div>
                    )}

                    {devoir.note && (
                        <div className="mt-4 p-4 rounded-xl bg-warning-50 border border-warning-200">
                            <div className="flex items-center gap-2 mb-2">
                                <svg className="w-4 h-4 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-xs font-bold text-warning-700 uppercase">Note du professeur</p>
                            </div>
                            <p className="text-sm text-warning-800 whitespace-pre-wrap leading-relaxed">{devoir.note}</p>
                        </div>
                    )}
                </div>

                {/* Attachments */}
                {(videoAtts.length > 0 || nonVideoAtts.length > 0) && (
                    <div className="card p-6">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Pièces jointes</h3>
                        {videoAtts.length > 0 && <AttachmentVideoPreview attachments={videoAtts} />}
                        {nonVideoAtts.length > 0 && <AttachmentList attachments={nonVideoAtts} readOnly />}
                    </div>
                )}

                {/* Submissions + Grading (professor/admin view) */}
                {isProfOrAdmin && devoir.completions && (
                    <div className="card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                                Soumissions ({totalSubmissions})
                            </h3>
                            {totalSubmissions > 0 && (
                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                    <span>Notés : <strong className="text-slate-700">{gradedCount}/{totalSubmissions}</strong></span>
                                    {avgGrade && (
                                        <span>Moyenne : <strong className="text-slate-700">{avgGrade}/{maxGrade}</strong></span>
                                    )}
                                </div>
                            )}
                        </div>

                        {totalSubmissions === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-6">Aucune soumission pour le moment.</p>
                        ) : (
                            <div className="space-y-4">
                                {devoir.completions.map(c => (
                                    <div key={c.id} className="border border-surface-200 rounded-xl p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700">
                                                    {c.student?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                                </div>
                                                <div>
                                                    <span className="font-semibold text-sm text-slate-900">{c.student?.name}</span>
                                                    <span className="text-xs text-slate-400 ml-2">{formatDateTime(c.completed_at)}</span>
                                                </div>
                                            </div>
                                            {c.graded_at && (
                                                <span className={`text-sm font-bold ${
                                                    (c.grade / maxGrade) >= 0.5 ? 'text-success-600' : 'text-danger-600'
                                                }`}>
                                                    {c.grade}/{maxGrade}
                                                </span>
                                            )}
                                        </div>

                                        {c.submission_text && (
                                            <p className="mt-3 text-sm text-slate-600 whitespace-pre-wrap bg-white rounded-lg p-3 border border-surface-100">{c.submission_text}</p>
                                        )}

                                        {c.submission_file && (
                                            <button
                                                type="button"
                                                onClick={() => setViewerFile({
                                                    url: `/storage/${c.submission_file}`,
                                                    original_name: c.submission_file_name || 'Fichier soumis',
                                                    mime_type: c.submission_file_name?.endsWith('.pdf') ? 'application/pdf'
                                                        : c.submission_file_name?.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image/' + (c.submission_file_name.split('.').pop())
                                                        : c.submission_file_name?.match(/\.(mp4|webm|avi|mov)$/i) ? 'video/' + (c.submission_file_name.split('.').pop())
                                                        : 'application/octet-stream',
                                                    type: c.submission_file_name?.endsWith('.pdf') ? 'file'
                                                        : c.submission_file_name?.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image'
                                                        : c.submission_file_name?.match(/\.(mp4|webm|avi|mov)$/i) ? 'video'
                                                        : 'file',
                                                })}
                                                className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 mt-2 font-medium cursor-pointer"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                {c.submission_file_name || 'Fichier soumis'}
                                            </button>
                                        )}

                                        {/* Grading form */}
                                        <GradeForm completion={c} maxGrade={maxGrade} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="flex gap-3">
                    <Link href={route('devoirs.index')} className="btn-secondary">
                        Retour aux devoirs
                    </Link>
                    {isProfOrAdmin && auth.user.role !== 'admin' && (
                        <Link href={route('devoirs.edit', devoir.id)} className="btn-primary">
                            Modifier
                        </Link>
                    )}
                </div>
            </div>
            <FileViewerModal attachment={viewerFile} onClose={() => setViewerFile(null)} />
        </AuthenticatedLayout>
    );
}
