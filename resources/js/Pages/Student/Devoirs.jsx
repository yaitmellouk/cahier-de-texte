import React, { useState, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList, AttachmentVideoPreview } from '@/Components/AttachmentUpload';
import FileViewerModal from '@/Components/FileViewerModal';
import ConfirmModal from '@/Components/ConfirmModal';

const fmt = (d) => d
    ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';

/* --- Deadline pill -------------------------------------------------------- */
function DeadlinePill({ d }) {
    if (d.is_overdue && !d.is_completed)
        return (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-danger-700 bg-danger-50 px-2 py-0.5 rounded-full">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                En retard . {fmt(d.deadline)}
            </span>
        );
    if (d.is_approaching && !d.is_completed)
        return (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-warning-600 bg-warning-50 border border-warning-50 px-2 py-0.5 rounded-full animate-pulse">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Deadline proche . {fmt(d.deadline)}
            </span>
        );
    return <span className="text-xs text-slate-400">Deadline: {fmt(d.deadline)}</span>;
}

/* --- Single devoir card --------------------------------------------------- */
function DevoirCard({ d, onViewFile }) {
    const [open,        setOpen]        = useState(false);
    const [subText,     setSubText]     = useState(d.my_submission?.submission_text || '');
    const [subFile,     setSubFile]     = useState(null);
    const [submitting,  setSubmitting]  = useState(false);
    const [retracting,  setRetracting]  = useState(false);
    const [errors,      setErrors]      = useState({});
    const [confirmRetract, setConfirmRetract] = useState(false);
    const fileRef = useRef();

    /* -- submit new / update existing -- */
    const handleSubmit = (e) => {
        e.preventDefault();
        setErrors({});

        const form = new FormData();
        form.append('submission_text', subText || '');
        if (subFile) form.append('submission_file', subFile);

        setSubmitting(true);
        router.post(route('devoirs.submit', d.id), form, {
            preserveScroll: true,
            onSuccess: () => {
                setSubFile(null);
                if (fileRef.current) fileRef.current.value = '';
            },
            onError: (errs) => setErrors(errs),
            onFinish: () => setSubmitting(false),
        });
    };

    /* -- retract -- */
    const handleRetract = () => {
        setRetracting(true);
        router.delete(route('devoirs.retract', d.id), {
            preserveScroll: true,
            onSuccess: () => { setSubText(''); setSubFile(null); },
            onFinish: () => setRetracting(false),
        });
    };

    const submitted      = !!d.my_submission;
    const hasAttachments = d.attachments && d.attachments.length > 0;
    const videoAtts      = d.attachments?.filter(a => a.type === 'video') || [];
    const fileAtts       = d.attachments?.filter(a => a.type !== 'video') || [];

    return (
        <div className={`card overflow-hidden transition-all
            ${d.is_completed ? 'border-success-500/30' : d.is_overdue ? 'border-danger-500/30' : d.is_approaching ? 'border-warning-600/30' : ''}`}>

            {/* Approaching banner */}
            {d.is_approaching && !d.is_completed && !d.is_overdue && (
                <div className="bg-warning-50 border-b border-warning-50 px-5 py-2">
                    <span className="text-xs font-bold text-warning-600 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        Deadline dans moins de 48h -- ne pas oublier !
                    </span>
                </div>
            )}

            {/* -- Header -- click to expand -- */}
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-surface-50 transition"
            >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                    {/* Status icon */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                        ${d.is_completed ? 'bg-success-50' : d.is_overdue ? 'bg-danger-50' : d.is_approaching ? 'bg-warning-50' : 'bg-primary-50'}`}>
                        {d.is_completed
                            ? <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                            : d.is_approaching
                                ? <svg className="w-5 h-5 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                : <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                        }
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className={`font-semibold text-slate-900 ${d.is_completed ? 'line-through text-slate-400' : ''}`}>
                                {d.title}
                            </h3>
                            {submitted && (
                                <span className="badge-success">Soumis</span>
                            )}
                            {d.my_submission?.graded_at && (
                                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                                    (d.my_submission.grade / (d.max_grade || 20)) >= 0.5
                                        ? 'bg-success-50 text-success-700'
                                        : 'bg-danger-50 text-danger-700'
                                }`}>
                                    {d.my_submission.grade}/{d.max_grade || 20}
                                </span>
                            )}
                            {d.note && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-warning-600 bg-warning-50 px-2 py-0.5 rounded-full">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Note
                                </span>
                            )}
                            {hasAttachments && (
                                <span className="badge-primary">
                                    <svg className="w-3 h-3 inline mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                    {d.attachments.length} fichier(s)
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="badge-neutral">{d.module?.name}</span>
                            <DeadlinePill d={d} />
                        </div>
                    </div>
                </div>

                <svg className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* -- Expanded detail -- */}
            {open && (
                <div className="border-t border-surface-100 divide-y divide-surface-50">

                    {/* Instructions */}
                    {d.description && (
                        <div className="px-6 py-5">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Instructions du professeur</p>
                            <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
                                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{d.description}</p>
                                {d.professor && <p className="text-xs text-slate-400 mt-2">-- {d.professor.name}</p>}
                            </div>
                        </div>
                    )}

                    {/* Note du professeur */}
                    {d.note && (
                        <div className="px-6 py-4">
                            <div className="p-4 rounded-xl bg-warning-50 border border-warning-200">
                                <div className="flex items-center gap-2 mb-2">
                                    <svg className="w-4 h-4 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-xs font-bold text-warning-700 uppercase">Note du professeur</p>
                                </div>
                                <p className="text-sm text-warning-800 whitespace-pre-wrap leading-relaxed">{d.note}</p>
                            </div>
                        </div>
                    )}

                    {/* Documents */}
                    {fileAtts.length > 0 && (
                        <div className="px-6 py-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Documents joints</p>
                            <AttachmentList attachments={fileAtts} readOnly />
                        </div>
                    )}

                    {/* Videos */}
                    {videoAtts.length > 0 && (
                        <div className="px-6 py-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Videos</p>
                            <AttachmentVideoPreview attachments={videoAtts} />
                        </div>
                    )}

                    {/* -- Submission section -- */}
                    <div className="px-6 py-5 bg-surface-50">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                            {submitted ? 'Ma soumission' : 'Soumettre mon travail'}
                        </p>

                        {/* Deadline passed - block new submissions */}
                        {d.is_overdue && !submitted && (
                            <div className="bg-danger-50 border border-danger-200 rounded-xl p-5 text-center">
                                <div className="w-12 h-12 rounded-full bg-danger-100 flex items-center justify-center mx-auto mb-3">
                                    <svg className="w-6 h-6 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <p className="text-sm font-bold text-danger-700">Date limite dépassée</p>
                                <p className="text-xs text-danger-600 mt-1">Vous ne pouvez plus soumettre ce devoir. La date limite était le {fmt(d.deadline)}.</p>
                            </div>
                        )}

                        {/* Already submitted -- show what was sent */}
                        {submitted && (
                            <div className="bg-white border border-success-500/20 rounded-xl p-4 mb-4 space-y-3">
                                <p className="text-xs font-semibold text-success-700 flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                                    Soumis le {fmt(d.my_submission.completed_at)}
                                </p>
                                {d.my_submission.submission_text && (
                                    <div className="bg-surface-50 rounded-lg p-3 border border-surface-100">
                                        <p className="text-xs text-slate-400 font-semibold mb-1">Votre reponse :</p>
                                        <p className="text-sm text-slate-700 whitespace-pre-wrap">{d.my_submission.submission_text}</p>
                                    </div>
                                )}
                                {d.my_submission.submission_file_url && (
                                    <button
                                        type="button"
                                        onClick={() => onViewFile && onViewFile({
                                            url: d.my_submission.submission_file_url,
                                            original_name: d.my_submission.submission_file_name || 'Fichier soumis',
                                            mime_type: d.my_submission.submission_file_name?.endsWith('.pdf') ? 'application/pdf'
                                                : d.my_submission.submission_file_name?.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image/' + (d.my_submission.submission_file_name.split('.').pop())
                                                : d.my_submission.submission_file_name?.match(/\.(mp4|webm|avi|mov)$/i) ? 'video/' + (d.my_submission.submission_file_name.split('.').pop())
                                                : 'application/octet-stream',
                                            type: d.my_submission.submission_file_name?.endsWith('.pdf') ? 'file'
                                                : d.my_submission.submission_file_name?.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image'
                                                : d.my_submission.submission_file_name?.match(/\.(mp4|webm|avi|mov)$/i) ? 'video'
                                                : 'file',
                                        })}
                                        className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-800 font-medium bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-100 cursor-pointer"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                        {d.my_submission.submission_file_name || 'Fichier soumis'}
                                    </button>
                                )}

                                {/* Grade display */}
                                {d.my_submission.graded_at && (
                                    <div className={`mt-3 p-3 rounded-lg border ${
                                        (d.my_submission.grade / (d.max_grade || 20)) >= 0.5
                                            ? 'bg-success-50 border-success-200'
                                            : 'bg-danger-50 border-danger-200'
                                    }`}>
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg font-bold">
                                                {d.my_submission.grade}/{d.max_grade || 20}
                                            </span>
                                            <div className="h-2 flex-1 max-w-[120px] rounded-full bg-white/60 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${
                                                        (d.my_submission.grade / (d.max_grade || 20)) >= 0.5 ? 'bg-success-500' : 'bg-danger-500'
                                                    }`}
                                                    style={{ width: `${Math.min(100, (d.my_submission.grade / (d.max_grade || 20)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                        {d.my_submission.feedback && (
                                            <p className="mt-2 text-sm italic text-slate-700">
                                                <span className="font-semibold not-italic">Commentaire :</span> {d.my_submission.feedback}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Form -- for new submission OR updating existing (hidden if overdue and not submitted) */}
                        {(!d.is_overdue || submitted) && (
                        <form onSubmit={handleSubmit} className="space-y-3">
                            {submitted && (
                                <p className="text-xs text-slate-500 font-medium">Modifier votre soumission :</p>
                            )}

                            {/* Deadline error from backend */}
                            {errors.deadline && (
                                <div className="bg-danger-50 border border-danger-200 rounded-lg p-3">
                                    <p className="text-sm text-danger-700 font-medium">{errors.deadline}</p>
                                </div>
                            )}

                            {/* Text area */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">
                                    {submitted ? 'Nouvelle reponse' : 'Votre reponse / commentaire'}
                                </label>
                                <textarea
                                    value={subText}
                                    onChange={e => setSubText(e.target.value)}
                                    rows={submitted ? 3 : 5}
                                    placeholder="Ecrivez votre reponse, expliquez votre demarche..."
                                    className="field w-full resize-y"
                                />
                                {errors.submission_text && (
                                    <p className="text-xs text-danger-500 mt-1">{errors.submission_text}</p>
                                )}
                            </div>

                            {/* File picker */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">
                                    {submitted ? 'Remplacer le fichier joint' : 'Joindre un fichier (PDF, image, video...)'}
                                </label>
                                <div className="flex items-center gap-2 bg-white border border-dashed border-surface-300 rounded-xl px-4 py-3">
                                    <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                    </svg>
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.webm,.zip,.ppt,.pptx"
                                        onChange={e => setSubFile(e.target.files[0] || null)}
                                        className="text-sm text-slate-500 flex-1 file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-primary-50 file:text-primary-700 file:text-xs file:font-semibold hover:file:bg-primary-100 cursor-pointer"
                                    />
                                </div>
                                {subFile && (
                                    <p className="text-xs text-success-600 mt-1 font-medium flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                        {subFile.name} selectionne
                                    </p>
                                )}
                                {errors.submission_file && (
                                    <p className="text-xs text-danger-500 mt-1">{errors.submission_file}</p>
                                )}
                            </div>

                            {/* Action buttons */}
                            <div className="flex items-center gap-3 pt-1">
                                <button
                                    type="submit"
                                    disabled={submitting || (!subText.trim() && !subFile)}
                                    className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (
                                        <>
                                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                            </svg>
                                            Envoi...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                            </svg>
                                            {submitted ? 'Mettre a jour' : 'Soumettre le devoir'}
                                        </>
                                    )}
                                </button>

                                {submitted && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmRetract(true)}
                                        disabled={retracting}
                                        className="btn-danger disabled:opacity-40"
                                    >
                                        {retracting ? 'Retrait...' : 'Retirer la soumission'}
                                    </button>
                                )}
                            </div>
                        </form>
                        )}
                    </div>
                </div>
            )}

            <ConfirmModal
                show={confirmRetract}
                title="Retirer"
                message="Retirer votre soumission ?"
                confirmLabel="Retirer"
                variant="warning"
                onConfirm={() => {
                    setConfirmRetract(false);
                    handleRetract();
                }}
                onCancel={() => setConfirmRetract(false)}
            />
        </div>
    );
}

/* --- Main page ------------------------------------------------------------ */
export default function StudentDevoirs({ auth, devoirs, completedCount, pendingCount }) {
    const [filter, setFilter] = useState('all');
    const [viewerFile, setViewerFile] = useState(null);

    const filtered = devoirs.filter(d => {
        if (filter === 'pending')   return !d.is_completed;
        if (filter === 'completed') return  d.is_completed;
        if (filter === 'overdue')   return  d.is_overdue && !d.is_completed;
        if (filter === 'soon')      return  d.is_approaching && !d.is_completed;
        return true;
    });

    const approachingCount = devoirs.filter(d => d.is_approaching && !d.is_completed).length;

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-bold text-slate-900">Mes Devoirs</h2>}
        >
            <Head title="Mes Devoirs" />

            {/* Global approaching alert */}
            {approachingCount > 0 && (
                <div className="mb-5 flex items-start gap-3 bg-warning-50 border border-warning-50 rounded-xl px-4 py-3">
                    <svg className="w-5 h-5 text-warning-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div className="flex-1">
                        <p className="text-sm font-bold text-warning-600">
                            {approachingCount} devoir{approachingCount > 1 ? 's' : ''} avec deadline dans moins de 48h !
                        </p>
                        <p className="text-xs text-warning-600/80 mt-0.5">Pensez a soumettre avant la date limite.</p>
                    </div>
                    <button onClick={() => setFilter('soon')}
                        className="text-xs font-semibold text-warning-600 hover:text-warning-600/80 whitespace-nowrap">
                        Voir
                    </button>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="card p-5">
                    <div className="text-2xl font-bold text-primary-600">{devoirs.length}</div>
                    <div className="text-xs font-medium text-slate-500 mt-1">Total</div>
                </div>
                <div className="card p-5">
                    <div className="text-2xl font-bold text-success-600">{completedCount}</div>
                    <div className="text-xs font-medium text-slate-500 mt-1">Soumis</div>
                </div>
                <div className="card p-5">
                    <div className="text-2xl font-bold text-warning-600">{pendingCount}</div>
                    <div className="text-xs font-medium text-slate-500 mt-1">En attente</div>
                </div>
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2 mb-5">
                {[
                    ['all',       'Tous'],
                    ['pending',   'En attente'],
                    ['soon',      `Deadline proche${approachingCount ? ` (${approachingCount})` : ''}`],
                    ['completed', 'Soumis'],
                    ['overdue',   'En retard'],
                ].map(([val, label]) => (
                    <button key={val} onClick={() => setFilter(val)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition
                            ${filter === val
                                ? val === 'soon' ? 'bg-warning-600 text-white' : 'bg-primary-600 text-white'
                                : 'bg-white text-slate-600 border border-surface-200 hover:bg-surface-50'}`}>
                        {label}
                    </button>
                ))}
            </div>

            {/* List */}
            <div className="space-y-3">
                {filtered.length === 0 ? (
                    <div className="card p-16 text-center">
                        <div className="w-16 h-16 bg-success-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <p className="text-slate-400 font-medium">Aucun devoir dans cette categorie.</p>
                    </div>
                ) : (
                    filtered.map(d => <DevoirCard key={d.id} d={d} onViewFile={setViewerFile} />)
                )}
            </div>
            <FileViewerModal attachment={viewerFile} onClose={() => setViewerFile(null)} />
        </AuthenticatedLayout>
    );
}
