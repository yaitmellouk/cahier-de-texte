import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const fmt = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function StudentQuizShow({ auth, quiz }) {
    const attempt = quiz.my_attempt;
    const questions = quiz.questions || [];
    const totalPoints = quiz.total_points || questions.reduce((s, q) => s + q.points, 0);
    const score = attempt ? parseFloat(attempt.score) : 0;
    const pct = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
    const passed = pct >= 50;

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
                </div>
            }
        >
            <Head title={`Resultats: ${quiz.title}`} />

            <div className="max-w-3xl space-y-6">
                {/* Score card */}
                {attempt?.completed_at ? (
                    <div className={`card p-6 border-l-4 ${passed ? 'border-l-success-500' : 'border-l-danger-500'}`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500 mb-1">Votre score</p>
                                <p className={`text-3xl font-bold ${passed ? 'text-success-600' : 'text-danger-600'}`}>
                                    {score}/{totalPoints}
                                </p>
                                <p className={`text-sm font-semibold mt-1 ${passed ? 'text-success-500' : 'text-danger-500'}`}>
                                    {pct.toFixed(0)}%
                                </p>
                            </div>
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
                                passed ? 'bg-success-50' : 'bg-danger-50'
                            }`}>
                                {passed ? (
                                    <svg className="w-10 h-10 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                ) : (
                                    <svg className="w-10 h-10 text-danger-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                )}
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${passed ? 'bg-success-500' : 'bg-danger-500'}`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-400 mt-4">
                            <span>{quiz.module?.name}</span>
                            <span>{quiz.duration_minutes} min</span>
                            {attempt.completed_at && <span>Termine le {fmt(attempt.completed_at)}</span>}
                        </div>
                    </div>
                ) : (
                    <div className="card p-6 text-center">
                        <p className="text-slate-500">Vous n'avez pas encore passe ce quiz.</p>
                        {quiz.available_from && new Date() < new Date(quiz.available_from) ? (
                            <p className="text-sm text-warning-600 font-medium mt-3">
                                Ce quiz sera disponible a partir du {fmt(quiz.available_from)}
                            </p>
                        ) : quiz.available_until && new Date() > new Date(quiz.available_until) ? (
                            <p className="text-sm text-danger-600 font-medium mt-3">
                                La periode de disponibilite de ce quiz est terminee.
                            </p>
                        ) : (
                            <Link href={route('quizzes.take', quiz.id)} className="btn-primary mt-4 inline-flex">
                                Commencer le quiz
                            </Link>
                        )}
                        {(quiz.available_from || quiz.available_until) && (
                            <div className="flex items-center justify-center gap-4 text-xs text-slate-400 mt-4">
                                {quiz.available_from && <span>Debut: {fmt(quiz.available_from)}</span>}
                                {quiz.available_until && <span>Fin: {fmt(quiz.available_until)}</span>}
                            </div>
                        )}
                    </div>
                )}

                {/* Questions review (only if completed) */}
                {attempt?.completed_at && (
                    <div>
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
                            Correction detaillee
                        </h3>
                        <div className="space-y-4">
                            {questions.map((q, i) => {
                                const studentAnswer = attempt.answers ? attempt.answers[String(q.id)] : undefined;
                                const isCorrect = studentAnswer !== undefined && parseInt(studentAnswer) === q.correct_option;
                                const hasAnswered = studentAnswer !== undefined;

                                return (
                                    <div key={q.id} className={`card p-5 border-l-4 ${
                                        isCorrect ? 'border-l-success-500' : 'border-l-danger-500'
                                    }`}>
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-primary-600">Q{i + 1}</span>
                                                {isCorrect ? (
                                                    <span className="badge-success text-xs">Correct</span>
                                                ) : (
                                                    <span className="badge-danger text-xs">Incorrect</span>
                                                )}
                                            </div>
                                            <span className={`text-xs font-bold ${isCorrect ? 'text-success-600' : 'text-danger-600'}`}>
                                                {isCorrect ? `+${q.points}` : '0'}/{q.points} pts
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-800 mb-4">{q.question}</p>
                                        <div className="space-y-2">
                                            {(q.options || []).map((opt, j) => {
                                                const isStudentChoice = hasAnswered && parseInt(studentAnswer) === j;
                                                const isCorrectOption = j === q.correct_option;
                                                let classes = 'bg-surface-50 text-slate-600';
                                                if (isCorrectOption) classes = 'bg-success-50 text-success-700 font-semibold';
                                                if (isStudentChoice && !isCorrectOption) classes = 'bg-danger-50 text-danger-700 line-through';

                                                return (
                                                    <div key={j} className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${classes}`}>
                                                        <span className="font-mono text-[10px] w-4 flex-shrink-0">{String.fromCharCode(65 + j)}.</span>
                                                        <span className="flex-1">{opt}</span>
                                                        {isCorrectOption && (
                                                            <svg className="w-4 h-4 text-success-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        )}
                                                        {isStudentChoice && !isCorrectOption && (
                                                            <svg className="w-4 h-4 text-danger-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {!hasAnswered && (
                                            <p className="text-xs text-slate-400 italic mt-2">Pas de reponse</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
