import React, { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) : '';
const fmtDateTime = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

function TodoWidget({ todos }) {
    const [showAdd, setShowAdd] = useState(false);
    const { data, setData, post, processing, reset, errors } = useForm({
        title: '',
        priority: 'medium',
        due_date: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('todos.store'), {
            preserveScroll: true,
            onSuccess: () => { reset(); setShowAdd(false); },
        });
    };

    const toggle = (id) => {
        router.post(route('todos.toggle', id), {}, { preserveScroll: true });
    };

    const remove = (id) => {
        router.delete(route('todos.destroy', id), { preserveScroll: true });
    };

    const priorityColors = {
        high: 'text-danger-600 bg-danger-50',
        medium: 'text-warning-600 bg-warning-50',
        low: 'text-slate-500 bg-slate-100',
    };

    const pending = todos.filter(t => !t.is_done);
    const done = todos.filter(t => t.is_done);

    return (
        <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Ma To-Do List
                    {pending.length > 0 && (
                        <span className="badge-primary">{pending.length}</span>
                    )}
                </h3>
                <button
                    onClick={() => setShowAdd(!showAdd)}
                    className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Ajouter
                </button>
            </div>

            {showAdd && (
                <form onSubmit={submit} className="mb-4 p-3 rounded-xl bg-surface-50 border border-surface-200 space-y-3">
                    <input
                        type="text"
                        value={data.title}
                        onChange={e => setData('title', e.target.value)}
                        placeholder="Nouvelle tache..."
                        className="field w-full text-sm"
                        autoFocus
                        required
                    />
                    <div className="flex items-center gap-3">
                        <select
                            value={data.priority}
                            onChange={e => setData('priority', e.target.value)}
                            className="field text-sm w-auto"
                        >
                            <option value="low">Basse</option>
                            <option value="medium">Moyenne</option>
                            <option value="high">Haute</option>
                        </select>
                        <input
                            type="date"
                            value={data.due_date}
                            onChange={e => setData('due_date', e.target.value)}
                            className="field text-sm w-auto"
                        />
                        <div className="flex-1" />
                        <button type="submit" disabled={processing} className="btn-primary text-sm py-1.5 px-3">
                            {processing ? '...' : 'Ajouter'}
                        </button>
                        <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary text-sm py-1.5 px-3">
                            Annuler
                        </button>
                    </div>
                    {errors.title && <p className="text-xs text-danger-600">{errors.title}</p>}
                </form>
            )}

            {pending.length === 0 && !showAdd ? (
                <p className="text-sm text-slate-400 text-center py-4">Aucune tache en cours. Ajoutez-en une !</p>
            ) : (
                <div className="space-y-1">
                    {pending.map(todo => (
                        <div key={todo.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-50 group transition">
                            <button
                                onClick={() => toggle(todo.id)}
                                className="w-5 h-5 rounded-full border-2 border-slate-300 hover:border-primary-500 flex-shrink-0 transition-colors flex items-center justify-center"
                            />
                            <span className="flex-1 text-sm text-slate-700">{todo.title}</span>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${priorityColors[todo.priority]}`}>
                                {todo.priority === 'high' ? '!' : todo.priority === 'medium' ? '.' : '-'}
                            </span>
                            {todo.due_date && (
                                <span className="text-xs text-slate-400">
                                    {fmtDate(todo.due_date)}
                                </span>
                            )}
                            <button
                                onClick={() => remove(todo.id)}
                                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-danger-500 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {done.length > 0 && (
                <details className="mt-3">
                    <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-600 font-medium">
                        {done.length} tache{done.length > 1 ? 's' : ''} terminee{done.length > 1 ? 's' : ''}
                    </summary>
                    <div className="mt-2 space-y-1">
                        {done.map(todo => (
                            <div key={todo.id} className="flex items-center gap-3 px-3 py-1.5 rounded-lg group">
                                <button
                                    onClick={() => toggle(todo.id)}
                                    className="w-5 h-5 rounded-full bg-success-500 border-2 border-success-500 flex-shrink-0 flex items-center justify-center"
                                >
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                    </svg>
                                </button>
                                <span className="flex-1 text-sm text-slate-400 line-through">{todo.title}</span>
                                <button
                                    onClick={() => remove(todo.id)}
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-danger-500 transition"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </details>
            )}
        </div>
    );
}

export default function ProfessorDashboard({ auth, todos, devoirs, quizzes = [], upcoming = [], stats }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Tableau de bord</h2>
                    <p className="text-sm text-slate-500 mt-0.5">Bienvenue, {auth.user.name}</p>
                </div>
            }
        >
            <Head title="Tableau de bord" />

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
                <div className="card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7l8-4 8 4-8 4-8-4Z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12l8 4 8-4M4 17l8 4 8-4" /></svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-primary-600">{stats.totalModules}</div>
                            <div className="text-xs font-medium text-slate-500">Modules</div>
                        </div>
                    </div>
                </div>
                <div className="card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-accent-100 flex items-center justify-center">
                            <svg className="w-5 h-5 text-accent-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-accent-700">{stats.totalDevoirs}</div>
                            <div className="text-xs font-medium text-slate-500">Devoirs</div>
                        </div>
                    </div>
                </div>
                <div className="card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-success-50 flex items-center justify-center">
                            <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-success-600">{stats.totalLecons}</div>
                            <div className="text-xs font-medium text-slate-500">Lecons</div>
                        </div>
                    </div>
                </div>
                <div className="card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                            <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-violet-600">{stats.totalQuizzes || 0}</div>
                            <div className="text-xs font-medium text-slate-500">Quizzes</div>
                        </div>
                    </div>
                </div>
                <div className="card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-warning-50 flex items-center justify-center">
                            <svg className="w-5 h-5 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-warning-600">{stats.pendingGrades}</div>
                            <div className="text-xs font-medium text-slate-500">A noter</div>
                        </div>
                    </div>
                </div>
                <div className="card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3" strokeWidth="1.8" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-5-5.92" /></svg>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-blue-600">{stats.totalStudents || 0}</div>
                            <div className="text-xs font-medium text-slate-500">Etudiants</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Todo Widget */}
                <TodoWidget todos={todos} />

                {/* Upcoming Deadlines */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Deadlines a venir
                        </h3>
                    </div>
                    {upcoming.length === 0 ? (
                        <div className="text-center py-6">
                            <div className="w-12 h-12 bg-success-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <svg className="w-6 h-6 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p className="text-sm text-slate-400">Aucune deadline a venir</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {upcoming.map(d => {
                                const daysLeft = Math.ceil((new Date(d.deadline) - new Date()) / 86400000);
                                const isUrgent = daysLeft <= 2;
                                return (
                                    <Link
                                        key={d.id}
                                        href={route('devoirs.show', d.id)}
                                        className="flex items-center justify-between p-3 rounded-lg border border-surface-200 hover:bg-surface-50 transition"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{d.title}</p>
                                            <p className="text-xs text-slate-400 mt-0.5">{d.module?.name} . {d.group?.name}</p>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                                isUrgent ? 'bg-danger-50 text-danger-700' : 'bg-warning-50 text-warning-700'
                                            }`}>
                                                {daysLeft <= 0 ? "Aujourd'hui" : `${daysLeft}j`}
                                            </span>
                                            <span className="text-xs text-slate-400">{fmtDateTime(d.deadline)}</span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Devoirs */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Devoirs recents
                        </h3>
                        <Link href={route('devoirs.index')} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                            Voir tout
                        </Link>
                    </div>

                    {devoirs.length === 0 ? (
                        <p className="text-sm text-slate-400 text-center py-4">Aucun devoir publie.</p>
                    ) : (
                        <div className="space-y-3">
                            {devoirs.map(d => (
                                <Link
                                    key={d.id}
                                    href={route('devoirs.show', d.id)}
                                    className="flex items-center justify-between p-3 rounded-lg border border-surface-200 hover:bg-surface-50 transition"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-slate-900 truncate">{d.title}</p>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {d.module?.name} . {d.group?.name}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                                        <span className="text-xs text-slate-500">
                                            {d.completions_count}/{d.students_in_group}
                                        </span>
                                        {d.ungraded_count > 0 && (
                                            <span className="badge-warning text-[10px]">{d.ungraded_count} a noter</span>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Quizzes */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Quizzes recents
                        </h3>
                        <Link href={route('quizzes.index')} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                            Voir tout
                        </Link>
                    </div>

                    {quizzes.length === 0 ? (
                        <div className="text-center py-6">
                            <p className="text-sm text-slate-400 mb-3">Aucun quiz cree.</p>
                            <Link href={route('quizzes.create')} className="btn-primary text-sm inline-flex">
                                Creer un quiz
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {quizzes.map(q => (
                                <Link
                                    key={q.id}
                                    href={route('quizzes.show', q.id)}
                                    className="flex items-center justify-between p-3 rounded-lg border border-surface-200 hover:bg-surface-50 transition"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{q.title}</p>
                                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                                q.is_published ? 'bg-success-50 text-success-700' : 'bg-warning-50 text-warning-700'
                                            }`}>
                                                {q.is_published ? 'Publie' : 'Brouillon'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {q.module?.name} . {q.group?.name}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 flex-shrink-0 ml-3 text-xs text-slate-500">
                                        <span>{q.questions_count}Q</span>
                                        <span>{q.attempts_count}/{q.students_in_group}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
