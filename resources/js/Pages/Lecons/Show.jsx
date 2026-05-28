import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList, AttachmentVideoPreview } from '@/Components/AttachmentUpload';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';

export default function LeconShow({ auth, lecon }) {
    const nonVideoAtts = lecon.attachments?.filter(a => a.type !== 'video') || [];
    const videoAtts = lecon.attachments?.filter(a => a.type === 'video') || [];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('lecons.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">{lecon.title}</h1>
                        <p className="text-sm text-slate-500 mt-0.5">
                            {lecon.module?.name}
                            {lecon.chapter && <> -- {lecon.chapter}</>}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={lecon.title} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Details */}
                <div className="card p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Module</p>
                            <p className="text-sm font-medium text-slate-900">{lecon.module?.name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Groupe</p>
                            <p className="text-sm font-medium text-slate-900">{lecon.group?.name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Publie le</p>
                            <p className="text-sm font-medium text-slate-900">{formatDate(lecon.created_at)}</p>
                        </div>
                    </div>

                    {lecon.professor && (
                        <p className="text-xs text-slate-400 mb-4">Par: {lecon.professor.name}</p>
                    )}

                    <div className="border-t border-surface-200 pt-4">
                        <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">{lecon.content}</p>
                    </div>
                </div>

                {/* Videos */}
                {videoAtts.length > 0 && (
                    <div className="card p-6">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Videos</h3>
                        <AttachmentVideoPreview attachments={videoAtts} />
                    </div>
                )}

                {/* Documents */}
                {nonVideoAtts.length > 0 && (
                    <div className="card p-6">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Documents & Ressources</h3>
                        <AttachmentList attachments={nonVideoAtts} readOnly />
                    </div>
                )}

                <div className="flex gap-3">
                    <Link href={route('lecons.index')} className="btn-secondary">
                        Retour aux lecons
                    </Link>
                    {auth.user.role === 'professor' && (
                        <Link href={route('lecons.edit', lecon.id)} className="btn-primary">
                            Modifier
                        </Link>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
