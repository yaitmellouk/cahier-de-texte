import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const fmt = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

function ScoreBadge({ score, max }) {
    const pct = max > 0 ? (score / max) * 100 : 0;
    const color = pct >= 80 ? 'text-success-700 bg-success-50' : pct >= 50 ? 'text-warning-700 bg-warning-50' : 'text-danger-700 bg-danger-50';
    return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-bold ${color}`}>{score}/{max}</span>;
}

function QuizAvailability({ quiz }) {
    const now = new Date();
    const from = quiz.available_from ? new Date(quiz.available_from) : null;
    const until = quiz.available_until ? new Date(quiz.available_until) : null;

    if (until && now > until) {
        return <span className="text-xs font-semibold text-danger-600 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Termine
        </span>;
    }
    if (from && now < from) {
        return <span className="text-xs font-semibold text-warning-600 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Commence le {fmt(quiz.available_from)}
        </span>;
    }
    if (until) {
        return <span className="text-xs text-slate-500 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Jusqu'au {fmt(quiz.available_until)}
        </span>;
    }
    return null;
}

function isQuizAvailable(quiz) {
    const now = new Date();
    if (quiz.available_from && now < new Date(quiz.available_from)) return false;
    if (quiz.available_until && now > new Date(quiz.available_until)) return false;
    return true;
}

export default function StudentQuizzes({ auth, quizzes }) {
    const pending = quizzes.filter(q => !q.my_attempt?.completed_at);
    const done = quizzes.filter(q => q.my_attempt?.completed_at);

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-bold text-slate-900">Mes Quizzes</h2>}
        >
            <Head title="Mes Quizzes" />

            {quizzes.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-slate-500 font-medium">Aucun quiz disponible pour le moment</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Pending quizzes */}
                    {pending.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
                                A passer ({pending.length})
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {pending.map(quiz => (
                                    <div key={quiz.id} className="card p-5 flex flex-col border-l-4 border-l-primary-400">
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-slate-900">{quiz.title}</h4>
                                            <p className="text-xs text-slate-400 mt-0.5">{quiz.module?.name}</p>
                                            {quiz.description && <p className="text-sm text-slate-500 mt-2 line-clamp-2">{quiz.description}</p>}
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-500 mt-4">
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
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                </svg>
                                                {quiz.total_points} pts
                                            </span>
                                        </div>
                                        <QuizAvailability quiz={quiz} />
                                        <div className="mt-4">
                                            {!isQuizAvailable(quiz) ? (
                                                <span className="btn-secondary w-full text-center text-sm opacity-50 cursor-not-allowed inline-block">
                                                    Non disponible
                                                </span>
                                            ) : quiz.my_attempt && !quiz.my_attempt.completed_at ? (
                                                <Link href={route('quizzes.take', quiz.id)} className="btn-primary w-full text-center text-sm">
                                                    Continuer le quiz
                                                </Link>
                                            ) : (
                                                <Link href={route('quizzes.take', quiz.id)} className="btn-primary w-full text-center text-sm">
                                                    Commencer le quiz
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Completed quizzes */}
                    {done.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
                                Termines ({done.length})
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {done.map(quiz => (
                                    <div key={quiz.id} className="card p-5 flex flex-col">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-slate-900">{quiz.title}</h4>
                                                <p className="text-xs text-slate-400 mt-0.5">{quiz.module?.name}</p>
                                            </div>
                                            <ScoreBadge score={parseFloat(quiz.my_attempt.score)} max={parseFloat(quiz.my_attempt.max_score)} />
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-400 mt-3">
                                            <span>{quiz.questions_count} questions</span>
                                            <span>{quiz.duration_minutes} min</span>
                                            <span>{fmt(quiz.my_attempt.completed_at)}</span>
                                        </div>
                                        <div className="mt-4">
                                            <Link href={route('quizzes.show', quiz.id)} className="btn-secondary w-full text-center text-sm">
                                                Voir les resultats
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </AuthenticatedLayout>
    );
}
