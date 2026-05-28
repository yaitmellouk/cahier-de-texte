import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Show({ auth, group, modules }) {
    const students = group?.students || [];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/groups" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">{group?.name}</h1>
                        <p className="text-sm text-slate-500 mt-0.5">
                            {group?.field?.name} — {group?.level?.name}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Groupe: ${group?.name}`} />

            <div className="space-y-6 max-w-4xl">
                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="card p-4 text-center">
                        <p className="text-2xl font-bold text-primary-600">{students.length}</p>
                        <p className="text-xs text-slate-500 mt-1">Etudiants</p>
                    </div>
                    <div className="card p-4 text-center">
                        <p className="text-2xl font-bold text-primary-600">{modules?.length || 0}</p>
                        <p className="text-xs text-slate-500 mt-1">Modules</p>
                    </div>
                    <div className="card p-4 text-center">
                        <p className="text-2xl font-bold text-primary-600">{group?.diary_entries?.length || 0}</p>
                        <p className="text-xs text-slate-500 mt-1">Seances</p>
                    </div>
                    <div className="card p-4 text-center">
                        <Link href={`/fields/${group?.field?.id}`} className="text-lg font-bold text-primary-600 hover:text-primary-700">
                            {group?.field?.name}
                        </Link>
                        <p className="text-xs text-slate-500 mt-1">Filiere</p>
                    </div>
                </div>

                {/* Students */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                            Etudiants ({students.length})
                        </h2>
                        <Link href={route('students.create')} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                            + Ajouter
                        </Link>
                    </div>
                    {students.length > 0 ? (
                        <div className="divide-y divide-surface-200">
                            {students.map((student) => (
                                <div key={student.id} className="flex items-center gap-3 py-3">
                                    {student.profile_photo_path ? (
                                        <img src={`/storage/${student.profile_photo_path}`} className="w-8 h-8 rounded-full object-cover" alt="" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">
                                            {student.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <Link href={route('students.show', student.id)} className="text-sm font-medium text-slate-900 hover:text-primary-600">
                                            {student.name}
                                        </Link>
                                        <p className="text-xs text-slate-400 truncate">{student.email}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 text-center py-4">Aucun etudiant dans ce groupe.</p>
                    )}
                </div>

                {/* Modules for this field+level */}
                <div className="card p-6">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                        Modules ({modules?.length || 0})
                    </h2>
                    {modules && modules.length > 0 ? (
                        <div className="divide-y divide-surface-200">
                            {modules.map((mod) => (
                                <div key={mod.id} className="py-3">
                                    <Link href={`/modules/${mod.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                                        {mod.name}
                                    </Link>
                                    {mod.professors && mod.professors.length > 0 && (
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Prof: {mod.professors.map(p => p.name).join(', ')}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">Aucun module pour cette filiere/niveau.</p>
                    )}
                </div>

                {/* Diary Entries */}
                <div className="card p-6">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                        Cahier de texte ({group?.diary_entries?.length || 0})
                    </h2>
                    {group?.diary_entries && group.diary_entries.length > 0 ? (
                        <div className="divide-y divide-surface-200">
                            {group.diary_entries.map((entry) => (
                                <div key={entry.id} className="py-3">
                                    <Link href={`/diary-entries/${entry.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                                        {new Date(entry?.session_date).toLocaleDateString('fr-FR')} — {entry?.module?.name}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">Aucune entree pour le moment.</p>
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
