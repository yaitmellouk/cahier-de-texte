import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Head, router } from '@inertiajs/react';

function formatTime(seconds) {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function QuizTake({ auth, quiz, questions, attempt, deadline }) {
    const [answers, setAnswers] = useState(attempt.answers || {});
    const [currentQ, setCurrentQ] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const hasSubmitted = useRef(false);
    const answersRef = useRef(answers);

    useEffect(() => { answersRef.current = answers; }, [answers]);

    // Calculate remaining seconds
    const calcRemaining = useCallback(() => {
        const dl = new Date(deadline).getTime();
        return Math.max(0, Math.floor((dl - Date.now()) / 1000));
    }, [deadline]);

    const [remaining, setRemaining] = useState(calcRemaining);

    const doSubmit = useCallback((forceAnswers) => {
        if (hasSubmitted.current) return;
        hasSubmitted.current = true;
        setSubmitting(true);
        const data = forceAnswers || answersRef.current;
        router.post(route('quizzes.submit', quiz.id), { answers: data }, {
            onFinish: () => setSubmitting(false),
        });
    }, [quiz.id]);

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            const r = calcRemaining();
            setRemaining(r);
            if (r <= 0) {
                clearInterval(timer);
                doSubmit();
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [calcRemaining, doSubmit]);

    const setAnswer = (questionId, optionIndex) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleSubmit = () => {
        doSubmit();
    };

    const q = questions[currentQ];
    const answeredCount = Object.keys(answers).length;
    const isUrgent = remaining <= 60;
    const isWarning = remaining <= 120 && remaining > 60;

    return (
        <div className="min-h-screen bg-surface-50">
            <Head title={`Quiz: ${quiz.title}`} />

            {/* Fixed top bar */}
            <div className="fixed top-0 inset-x-0 z-50 bg-white border-b border-surface-200 shadow-sm">
                <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                        <h1 className="text-sm font-bold text-slate-900 truncate">{quiz.title}</h1>
                        <span className="text-xs text-slate-400 flex-shrink-0">
                            {answeredCount}/{questions.length}
                        </span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-mono font-bold ${
                        isUrgent ? 'bg-danger-50 text-danger-700 animate-pulse' :
                        isWarning ? 'bg-warning-50 text-warning-700' :
                        'bg-surface-100 text-slate-700'
                    }`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {formatTime(remaining)}
                    </div>
                </div>
                {/* Progress bar */}
                <div className="h-1 bg-surface-100">
                    <div
                        className="h-full bg-primary-500 transition-all duration-300"
                        style={{ width: `${(answeredCount / questions.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Main content */}
            <div className="max-w-3xl mx-auto px-4 pt-20 pb-32">
                {/* Question navigation dots */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {questions.map((qItem, i) => {
                        const isAnswered = answers[qItem.id] !== undefined;
                        const isCurrent = i === currentQ;
                        return (
                            <button
                                key={qItem.id}
                                onClick={() => setCurrentQ(i)}
                                className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                                    isCurrent
                                        ? 'bg-primary-600 text-white shadow-md scale-110'
                                        : isAnswered
                                            ? 'bg-success-100 text-success-700 hover:bg-success-200'
                                            : 'bg-surface-100 text-slate-500 hover:bg-surface-200'
                                }`}
                            >
                                {i + 1}
                            </button>
                        );
                    })}
                </div>

                {/* Current question */}
                {q && (
                    <div className="card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold text-primary-600 uppercase">
                                Question {currentQ + 1} / {questions.length}
                            </span>
                            <span className="text-xs text-slate-400">{q.points} pts</span>
                        </div>
                        <p className="text-lg font-medium text-slate-900 mb-6">{q.question}</p>

                        <div className="space-y-3">
                            {q.options.map((opt, optIdx) => {
                                const isSelected = answers[q.id] === optIdx;
                                return (
                                    <button
                                        key={optIdx}
                                        type="button"
                                        onClick={() => setAnswer(q.id, optIdx)}
                                        className={`w-full text-left flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                                            isSelected
                                                ? 'border-primary-500 bg-primary-50 shadow-sm'
                                                : 'border-surface-200 hover:border-primary-300 hover:bg-surface-50'
                                        }`}
                                    >
                                        <span className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold transition-all ${
                                            isSelected
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-surface-100 text-slate-500'
                                        }`}>
                                            {String.fromCharCode(65 + optIdx)}
                                        </span>
                                        <span className={`text-sm ${isSelected ? 'font-semibold text-primary-800' : 'text-slate-700'}`}>
                                            {opt}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6">
                    <button
                        type="button"
                        onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                        disabled={currentQ === 0}
                        className="btn-secondary text-sm disabled:opacity-40"
                    >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                        Precedent
                    </button>

                    {currentQ < questions.length - 1 ? (
                        <button
                            type="button"
                            onClick={() => setCurrentQ(currentQ + 1)}
                            className="btn-primary text-sm"
                        >
                            Suivant
                            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setShowConfirm(true)}
                            className="btn-primary text-sm"
                        >
                            Terminer le quiz
                        </button>
                    )}
                </div>
            </div>

            {/* Submit confirmation modal */}
            {showConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Soumettre le quiz ?</h3>
                        <p className="text-sm text-slate-500 mb-1">
                            Vous avez repondu a {answeredCount} question{answeredCount !== 1 ? 's' : ''} sur {questions.length}.
                        </p>
                        {answeredCount < questions.length && (
                            <p className="text-sm text-warning-600 font-medium mb-4">
                                Attention : {questions.length - answeredCount} question{questions.length - answeredCount !== 1 ? 's' : ''} sans reponse !
                            </p>
                        )}
                        <div className="flex items-center gap-3 mt-5">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="btn-primary flex-1"
                            >
                                {submitting ? 'Envoi...' : 'Confirmer'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowConfirm(false)}
                                className="btn-secondary flex-1"
                            >
                                Revenir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
