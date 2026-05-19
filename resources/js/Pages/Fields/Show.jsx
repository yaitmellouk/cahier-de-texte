import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Show({ auth, field }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/fields" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Détails de la Filière</h1>
                </div>
            }
        >
            <Head title="Détails de la Filière" />

            <div className="space-y-6 max-w-4xl">
                {/* Field Information */}
                <div className="card p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Informations</h2>
                    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                        <div>
                            <dt className="text-sm text-slate-500">Nom</dt>
                            <dd className="mt-1 text-sm font-medium text-slate-900">{field.name}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-slate-500">Description</dt>
                            <dd className="mt-1 text-sm text-slate-700">{field.description || 'N/A'}</dd>
                        </div>
                    </dl>
                </div>

                {/* Groups */}
                <div className="card p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Groupes</h2>
                    {field.groups && field.groups.length > 0 ? (
                        <ul className="divide-y divide-surface-200">
                            {field.groups.map((group) => (
                                <li key={group.id} className="py-3">
                                    <Link href={`/groups/${group.id}`} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                                        {group.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-500">Aucun groupe assigné.</p>
                    )}
                </div>

                {/* Modules */}
                <div className="card p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Modules</h2>
                    {field.modules && field.modules.length > 0 ? (
                        <ul className="divide-y divide-surface-200">
                            {field.modules.map((module) => (
                                <li key={module.id} className="py-3">
                                    <Link href={`/modules/${module.id}`} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                                        {module.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-500">Aucun module assigné.</p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <Link href={`/fields/${field.id}/edit`} className="btn-primary">Modifier</Link>
                    <Link href="/fields" className="btn-secondary">Retour aux Filières</Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
