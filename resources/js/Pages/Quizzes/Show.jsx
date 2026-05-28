import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const fmt = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

function ScoreBadge({ score, max }) {
    if (score === null || score === undefined) return null;
    const pct = max > 0 ? (score / max) * 100 : 0;
    const color = pct >= 80 ? 'text-success-700 bg-success-50' : pct >= 50 ? 'text-warning-700 bg-warning-50' : 'text-danger-700 bg-danger-50';
    return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>{score}/{max} ({pct.toFixed(0)}%)</span>;
}

export default function QuizShow({ auth, quiz }) {
    const attempts = quiz.attempts || [];
    const completed = attempts.filter(a => a.completed_at);
    const avgScore = completed.length > 0 ? (completed.reduce((s, a) => s + parseFloat(a.score || 0), 0) / completed.length).toFixed(1) : null;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('quizzes.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900 truncate">{quiz.title}</h1>
                    <span className={`badge-${quiz.is_published ? 'success' : 'warning'} ml-2`}>
                        {quiz.is_published ? 'Publie' : 'Brouillon'}
                    </span>
                </div>
            }
        >
            <Head title={quiz.title} />

            <div className="max-w-4xl space-y-6">
                {/* Quiz Info */}
                <div className="card p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                        <div>
                            <p className="text-2xl font-bold text-primary-600">{quiz.questions?.length || 0}</p>
                            <p className="text-xs text-slate-500 mt-1">Questions</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-primary-600">{quiz.total_points || 0}</p>
                            <p className="text-xs text-slate-500 mt-1">Points total</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-primary-600">{quiz.duration_minutes}</p>
                            <p className="text-xs text-slate-500 mt-1">Minutes</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-primary-600">{completed.length}/{quiz.students_in_group || 0}</p>
                            <p className="text-xs text-slate-500 mt-1">Participations</p>
                        </div>
                    </div>
                    {quiz.description && <p className="text-sm text-slate-600 mt-4 border-t border-surface-200 pt-4">{quiz.description}</p>}
                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-3 flex-wrap">
                        <span>{quiz.module?.name}</span>
                        <span>{quiz.group?.name}</span>
                        {quiz.professor && <span>Par {quiz.professor.name}</span>}
                        {quiz.available_from && <span>Debut: {fmt(quiz.available_from)}</span>}
                        {quiz.available_until && <span>Fin: {fmt(quiz.available_until)}</span>}
                    </div>
                </div>

                {/* Stats summary */}
                {completed.length > 0 && (
                    <div className="card p-5">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Statistiques</h3>
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="text-lg font-bold text-slate-800">{avgScore}/{quiz.total_points}</p>
                                <p className="text-xs text-slate-500">Moyenne</p>
                            </div>
                            <div>
                                <p className="text-lg font-bold text-success-600">
                                    {Math.max(...completed.map(a => parseFloat(a.score || 0)))}/{quiz.total_points}
                                </p>
                                <p className="text-xs text-slate-500">Meilleur</p>
                            </div>
                            <div>
                                <p className="text-lg font-bold text-danger-600">
                                    {Math.min(...completed.map(a => parseFloat(a.score || 0)))}/{quiz.total_points}
                                </p>
                                <p className="text-xs text-slate-500">Plus bas</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Attempts table */}
                <div className="card overflow-hidden">
                    <div className="px-5 py-4 border-b border-surface-200">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                            Tentatives ({attempts.length})
                        </h3>
                    </div>
                    {attempts.length === 0 ? (
                        <div className="p-10 text-center text-slate-400 text-sm">Aucune tentative pour le moment</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-surface-200 bg-surface-50">
                                        <th className="text-left px-5 py-3 font-semibold text-slate-600">Etudiant</th>
                                        <th className="text-left px-5 py-3 font-semibold text-slate-600">Score</th>
                                        <th className="text-left px-5 py-3 font-semibold text-slate-600">Statut</th>
                                        <th className="text-left px-5 py-3 font-semibold text-slate-600">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-surface-100">
                                    {attempts.map(attempt => (
                                        <tr key={attempt.id} className="hover:bg-surface-50 transition-colors">
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-2">
                                                    {attempt.student?.profile_photo_url ? (
                                                        <img src={attempt.student.profile_photo_url} className="w-7 h-7 rounded-full object-cover" alt="" />
                                                    ) : (
                                                        <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">
                                                            {attempt.student?.name?.charAt(0)?.toUpperCase() || '?'}
                                                        </div>
                                                    )}
                                                    <span className="font-medium text-slate-800">{attempt.student?.name || 'Inconnu'}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3">
                                                {attempt.completed_at ? (
                                                    <ScoreBadge score={parseFloat(attempt.score)} max={parseFloat(attempt.max_score)} />
                                                ) : (
                                                    <span className="text-slate-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3">
                                                {attempt.completed_at ? (
                                                    <span className="badge-success">Termine</span>
                                                ) : (
                                                    <span className="badge-warning">En cours</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3 text-slate-500 text-xs">
                                                {attempt.completed_at ? fmt(attempt.completed_at) : fmt(attempt.started_at)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Questions review */}
                <div>
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Questions</h3>
                    <div className="space-y-3">
                        {(quiz.questions || []).map((q, i) => (
                            <div key={q.id} className="card p-4 border-l-4 border-l-primary-500">
                                <div className="flex items-start justify-between mb-2">
                                    <span className="text-sm font-bold text-primary-600">Q{i + 1}</span>
                                    <span className="text-xs text-slate-400">{q.points} pts</span>
                                </div>
                                <p className="text-sm text-slate-800 mb-3">{q.question}</p>
                                <div className="space-y-1">
                                    {(q.options || []).map((opt, j) => (
                                        <div
                                            key={j}
                                            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg ${
                                                j === q.correct_option
                                                    ? 'bg-success-50 text-success-700 font-semibold'
                                                    : 'bg-surface-50 text-slate-600'
                                            }`}
                                        >
                                            <span className="font-mono text-[10px] w-4">{String.fromCharCode(65 + j)}.</span>
                                            <span>{opt}</span>
                                            {j === q.correct_option && (
                                                <svg className="w-3.5 h-3.5 ml-auto text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-3">
                    {auth.user.role !== 'admin' && (
                        <Link href={route('quizzes.edit', quiz.id)} className="btn-primary">
                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Modifier le quiz
                        </Link>
                    )}
                    <Link href={route('quizzes.index')} className="btn-secondary">
                        Retour aux quizzes
                    </Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
