import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Show({ auth, field }) {
    const groups = field.groups || [];
    const modules = field.modules || [];
    const totalStudents = groups.reduce((sum, g) => sum + (g.students?.length || 0), 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/fields" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">{field.name}</h1>
                        {field.description && <p className="text-sm text-slate-500 mt-0.5">{field.description}</p>}
                    </div>
                </div>
            }
        >
            <Head title={`Filiere: ${field.name}`} />

            <div className="space-y-6 max-w-4xl">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="card p-4 text-center">
                        <p className="text-2xl font-bold text-primary-600">{groups.length}</p>
                        <p className="text-xs text-slate-500 mt-1">Groupes</p>
                    </div>
                    <div className="card p-4 text-center">
                        <p className="text-2xl font-bold text-primary-600">{modules.length}</p>
                        <p className="text-xs text-slate-500 mt-1">Modules</p>
                    </div>
                    <div className="card p-4 text-center">
                        <p className="text-2xl font-bold text-primary-600">{totalStudents}</p>
                        <p className="text-xs text-slate-500 mt-1">Etudiants</p>
                    </div>
                </div>

                {/* Groups */}
                <div className="card p-6">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                        Groupes ({groups.length})
                    </h2>
                    {groups.length > 0 ? (
                        <div className="divide-y divide-surface-200">
                            {groups.map((group) => (
                                <div key={group.id} className="flex items-center justify-between py-3">
                                    <div>
                                        <Link href={`/groups/${group.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                                            {group.name}
                                        </Link>
                                        {group.level && (
                                            <span className="text-xs text-slate-400 ml-2">{group.level.name}</span>
                                        )}
                                    </div>
                                    <span className="text-xs text-slate-500">{group.students?.length || 0} etudiants</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">Aucun groupe dans cette filiere.</p>
                    )}
                </div>

                {/* Modules */}
                <div className="card p-6">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                        Modules ({modules.length})
                    </h2>
                    {modules.length > 0 ? (
                        <div className="divide-y divide-surface-200">
                            {modules.map((mod) => (
                                <div key={mod.id} className="py-3">
                                    <div className="flex items-center justify-between">
                                        <Link href={`/modules/${mod.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                                            {mod.name}
                                        </Link>
                                        {mod.level && (
                                            <span className="text-xs text-slate-400">{mod.level.name}</span>
                                        )}
                                    </div>
                                    {mod.professors && mod.professors.length > 0 && (
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Prof: {mod.professors.map(p => p.name).join(', ')}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">Aucun module dans cette filiere.</p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <Link href={`/fields/${field.id}/edit`} className="btn-primary">Modifier</Link>
                    <Link href="/fields" className="btn-secondary">Retour aux Filieres</Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
