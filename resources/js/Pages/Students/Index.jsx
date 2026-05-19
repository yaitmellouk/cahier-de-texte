import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import SelectInput from '@/Components/SelectInput';

export default function StudentsIndex({ auth, students, groups, filters, totalStudents }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [groupFilter, setGroupFilter] = useState(filters?.group_id || '');
    const [confirmDelete, setConfirmDelete] = useState(null);

    const applyFilters = () => {
        router.get(route('students.index'), { search, group_id: groupFilter }, { preserveState: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Étudiants</h1>
                        <p className="text-sm text-slate-500">{totalStudents} étudiant{totalStudents > 1 ? 's' : ''} au total</p>
                    </div>
                    <Link href={route('students.create')} className="btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Ajouter
                    </Link>
                </div>
            }
        >
            <Head title="Étudiants" />

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && applyFilters()}
                        className="field pl-10"
                    />
                </div>
                <SelectInput
                    options={groups.map(g => ({ value: g.id, label: g.name }))}
                    value={groupFilter}
                    onChange={(val) => setGroupFilter(val)}
                    placeholder="Tous les groupes"
                />
                <button onClick={applyFilters} className="btn-primary">
                    Filtrer
                </button>
            </div>

            <div className="table-container">
                {students.data.length === 0 ? (
                    <div className="p-16 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400 mb-4">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14 2.5 9 12 4l9.5 5L12 14Zm0 0v6" />
                            </svg>
                        </div>
                        <p className="font-medium text-slate-500">Aucun étudiant trouvé.</p>
                        <Link href={route('students.create')} className="text-primary-600 hover:underline font-medium text-sm mt-2 block">
                            Ajouter le premier étudiant
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-surface-200">
                            <thead className="bg-surface-50">
                                <tr>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Nom</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Email</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Groupe</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 hidden sm:table-cell">Filière / Niveau</th>
                                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-200 bg-white">
                                {students.data.map(s => (
                                    <tr key={s.id} className="hover:bg-surface-50 transition-colors">
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-sm font-bold text-primary-700">
                                                    {s.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-semibold text-slate-900 text-sm">{s.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500">{s.email}</td>
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {s.group ? (
                                                <span className="badge badge-success">{s.group.name}</span>
                                            ) : (
                                                <span className="text-slate-400 text-sm italic">Aucun</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 hidden sm:table-cell">
                                            {s.group?.field?.name ? (
                                                <>
                                                    <span className="text-slate-700 font-medium">{s.group.field.name}</span>
                                                    {s.group?.level?.name && <span className="text-slate-300 mx-1">/</span>}
                                                    {s.group?.level?.name && <span>{s.group.level.name}</span>}
                                                </>
                                            ) : '—'}
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={route('students.edit', s.id)} className="btn-secondary btn-sm">
                                                    Modifier
                                                </Link>
                                                <button onClick={() => setConfirmDelete(s.id)} className="btn-danger btn-sm">
                                                    Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {students.last_page > 1 && (
                <div className="flex justify-center gap-1.5 mt-6">
                    {students.links.map((link, i) => (
                        <button
                            key={i}
                            onClick={() => link.url && router.get(link.url)}
                            disabled={!link.url}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                link.active
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-white border border-surface-300 text-slate-600 hover:bg-surface-50'
                            } disabled:opacity-40 disabled:cursor-not-allowed`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}

            <ConfirmModal
                show={confirmDelete !== null}
                title="Supprimer"
                message="Êtes-vous sûr de vouloir supprimer cet étudiant ?"
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => {
                    router.delete(route('students.destroy', confirmDelete), { preserveScroll: true });
                    setConfirmDelete(null);
                }}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
