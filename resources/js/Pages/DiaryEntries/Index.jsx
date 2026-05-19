import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import { format } from 'date-fns';

export default function Index({ auth, entries = [], filterDate = '' }) {
    const [confirmDelete, setConfirmDelete] = useState(null);

    const handleDateChange = (e) => {
        const date = e.target.value;
        window.location.href = date ? `?date=${date}` : window.location.pathname;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Diary Entries</h1>
                        <p className="text-sm text-slate-500 mt-0.5">{entries.length} entr{entries.length !== 1 ? 'ies' : 'y'}</p>
                    </div>
                    <Link href={route('diary-entries.create')} className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Add Entry
                    </Link>
                </div>
            }
        >
            <Head title="Diary Entries" />

            {/* Filters */}
            <div className="card p-4 mb-6">
                <div className="flex flex-wrap items-center gap-3">
                    <label htmlFor="filter-date" className="text-sm font-medium text-slate-700">Filter by date:</label>
                    <input
                        id="filter-date"
                        type="date"
                        value={filterDate || ''}
                        onChange={handleDateChange}
                        className="field w-auto"
                    />
                    {filterDate && (
                        <button
                            onClick={() => window.location.href = window.location.pathname}
                            className="text-sm font-medium text-slate-400 hover:text-danger-600 transition-colors"
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {entries.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">No diary entries found.</p>
                    <Link href={route('diary-entries.create')} className="text-primary-600 hover:text-primary-700 text-sm font-semibold mt-2 inline-block">
                        Create the first entry
                    </Link>
                </div>
            ) : (
                <div className="table-container">
                    <table className="w-full min-w-[1200px] divide-y divide-surface-200">
                        <thead>
                            <tr className="bg-surface-50">
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Module</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Group</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Content</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">View</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-200">
                            {entries.map((entry) => (
                                <tr key={entry.id} className="hover:bg-surface-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                        {format(new Date(entry.session_date), 'PP')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                        {format(new Date(entry.start_time), 'p')} - {format(new Date(entry.end_time), 'p')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="badge-primary">{entry.module.name}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="badge-neutral">{entry.group.name}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-slate-700 max-w-xs truncate">
                                            {entry.content}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <Link href={route('diary-entries.show', entry.id)} className="text-slate-400 hover:text-primary-600 transition-colors" title="View details">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <Link
                                            href={route('diary-entries.edit', entry.id)}
                                            className="text-primary-600 hover:text-primary-700 mr-4"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            onClick={() => setConfirmDelete(entry.id)}
                                            className="text-danger-600 hover:text-danger-700"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Delete"
                message="Are you sure you want to delete this diary entry?"
                confirmLabel="Delete"
                variant="danger"
                onConfirm={() => {
                    router.delete(route('diary-entries.destroy', confirmDelete), { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
