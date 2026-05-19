import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const formatTime = (dateTimeStr) => {
    if (!dateTimeStr) return '';
    const date = new Date(dateTimeStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export default function Show({ auth, entry }) {
    const canEdit = auth.user.role === 'admin' || auth.user.id === entry.user_id;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href="/diary-entries" className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Diary Entry Details</h1>
                </div>
            }
        >
            <Head title="Diary Entry Details" />

            <div className="max-w-3xl mx-auto space-y-6">
                {/* Session Information */}
                <div className="card p-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Session Information</h3>
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Module</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{entry.module.name}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Group</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{entry.group.name}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Professor</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{entry.user.name}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Session Date</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{formatDate(entry.session_date)}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold text-slate-500 uppercase">Time</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">
                                {formatTime(entry.start_time)} - {formatTime(entry.end_time)}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Session Content */}
                <div className="card p-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Session Content</h3>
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
                    <Link href="/diary-entries" className="btn-secondary">
                        Back to Diary Entries
                    </Link>
                    {canEdit && (
                        <Link href={`/diary-entries/${entry.id}/edit`} className="btn-primary">
                            Edit Entry
                        </Link>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
