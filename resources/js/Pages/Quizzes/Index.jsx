import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

export default function QuizzesIndex({ auth, quizzes, modules }) {
    const [confirmDelete, setConfirmDelete] = React.useState(null);

    const handleDelete = (id) => {
        router.delete(route('quizzes.destroy', id), { preserveScroll: true });
        setConfirmDelete(null);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900">Quizzes</h2>
                    {auth.user.role !== 'admin' && (
                        <Link href={route('quizzes.create')} className="btn-primary">
                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Nouveau Quiz
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Quizzes" />

            {quizzes.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun quiz créé</p>
                    {auth.user.role !== 'admin' && (
                        <Link href={route('quizzes.create')} className="btn-primary mt-4 inline-flex">Créer un quiz</Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quizzes.map(quiz => (
                        <div key={quiz.id} className="card p-5 flex flex-col">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1 min-w-0">
                                    <Link href={route('quizzes.show', quiz.id)} className="font-semibold text-slate-900 hover:text-primary-600 transition-colors">
                                        {quiz.title}
                                    </Link>
                                    <p className="text-xs text-slate-400 mt-0.5">{quiz.module?.name} • {quiz.group?.name}</p>
                                </div>
                                <span className={`badge-${quiz.is_published ? 'success' : 'warning'} flex-shrink-0 ml-2`}>
                                    {quiz.is_published ? 'Publié' : 'Brouillon'}
                                </span>
                            </div>

                            <div className="flex items-center gap-4 text-xs text-slate-500 mb-2">
                                <span className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {quiz.questions_count} questions
                                </span>
                                <span className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {quiz.duration_minutes} min
                                </span>
                                <span className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {quiz.attempts_count}/{quiz.students_in_group}
                                </span>
                            </div>
                            {(quiz.available_from || quiz.available_until) && (
                                <div className="flex items-center gap-3 text-xs text-slate-400 mb-4">
                                    {quiz.available_from && <span>Debut: {fmt(quiz.available_from)}</span>}
                                    {quiz.available_until && <span>Fin: {fmt(quiz.available_until)}</span>}
                                </div>
                            )}

                            <div className="mt-auto flex items-center gap-2">
                                <Link href={route('quizzes.show', quiz.id)} className="btn-secondary text-sm flex-1 text-center">
                                    Voir
                                </Link>
                                {auth.user.role !== 'admin' && (
                                    <Link href={route('quizzes.edit', quiz.id)} className="btn-secondary text-sm text-primary-600 hover:text-primary-700 hover:bg-primary-50">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </Link>
                                )}
                                <button
                                    onClick={() => setConfirmDelete(quiz.id)}
                                    className="btn-secondary text-sm text-danger-600 hover:text-danger-700 hover:bg-danger-50"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                show={!!confirmDelete}
                title="Supprimer le quiz"
                message="Cette action est irréversible. Les tentatives des étudiants seront aussi supprimées."
                confirmLabel="Supprimer"
                variant="danger"
                onConfirm={() => handleDelete(confirmDelete)}
                onCancel={() => setConfirmDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
