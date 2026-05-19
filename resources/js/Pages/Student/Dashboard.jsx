import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { motion } from 'framer-motion';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
const formatDateTime = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

/* Countdown */
function Countdown({ deadline }) {
    const [diff, setDiff] = useState(() => new Date(deadline) - new Date());
    useEffect(() => {
        const t = setInterval(() => setDiff(new Date(deadline) - new Date()), 60000);
        return () => clearInterval(t);
    }, [deadline]);
    if (diff <= 0) return <span className="text-danger-500 font-bold">Expire</span>;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    if (days > 0) return <span className="font-bold text-warning-600">{days}j {hours}h</span>;
    return <span className="font-bold text-danger-500">{hours}h restantes</span>;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function StudentDashboard({ auth, student, devoirs, recentLecons, annonces, stats }) {
    const pendingDevoirs = devoirs.filter(d => !d.is_completed && !d.is_overdue);
    const overdueDevoirs = devoirs.filter(d => !d.is_completed && d.is_overdue);
    const completionRate = stats.totalDevoirs > 0 ? Math.round((stats.completedDevoirs / stats.totalDevoirs) * 100) : 0;

    const handleToggle = (devoir) => {
        router.post(route('devoirs.toggle-complete', devoir.id), {}, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Bonjour, {student.name}
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {student.group?.name}
                        {student.group?.field && <> -- {student.group.field.name}</>}
                        {student.group?.level && <> -- {student.group.level.name}</>}
                    </p>
                </div>
            }
        >
            <Head title="Mon Tableau de Bord" />

            <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">

                {/* -- Top stats row -- */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                    {/* Completion Rate */}
                    <motion.div variants={item}
                        className="bg-primary-600 rounded-xl p-6 text-white shadow-lg col-span-2 lg:col-span-1"
                    >
                        <p className="text-white/70 text-sm font-medium mb-2">Taux de completion</p>
                        <div className="flex items-end gap-3">
                            <span className="text-5xl font-bold leading-none">{completionRate}%</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2.5 mt-4">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${completionRate}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="bg-white rounded-full h-2.5"
                            />
                        </div>
                    </motion.div>

                    {/* Total Devoirs */}
                    <motion.div variants={item}
                        className="card-hover p-6"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-11 h-11 rounded-xl bg-primary-100 flex items-center justify-center">
                                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                            </div>
                        </div>
                        <p className="text-4xl font-bold text-slate-900 leading-none">{stats.totalDevoirs}</p>
                        <p className="text-sm font-medium text-slate-500 mt-2">Total Devoirs</p>
                    </motion.div>

                    {/* Completed */}
                    <motion.div variants={item}
                        className="card-hover p-6"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-11 h-11 rounded-xl bg-success-50 flex items-center justify-center">
                                <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                        </div>
                        <p className="text-4xl font-bold text-slate-900 leading-none">{stats.completedDevoirs}</p>
                        <p className="text-sm font-medium text-slate-500 mt-2">Completes</p>
                    </motion.div>

                    {/* Pending */}
                    <motion.div variants={item}
                        className="card-hover p-6"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-11 h-11 rounded-xl bg-warning-50 flex items-center justify-center">
                                <svg className="w-5 h-5 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                        </div>
                        <p className="text-4xl font-bold text-slate-900 leading-none">{stats.pendingDevoirs}</p>
                        <p className="text-sm font-medium text-slate-500 mt-2">En attente</p>
                    </motion.div>
                </div>

                {/* -- Main content -- */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                    {/* Left column: Devoirs + Lecons (3/5) */}
                    <div className="lg:col-span-3 space-y-6">

                        {/* Overdue alert */}
                        {overdueDevoirs.length > 0 && (
                            <motion.div variants={item}
                                className="bg-danger-50 border border-danger-500/20 rounded-xl p-5"
                            >
                                <h3 className="text-base font-bold text-danger-700 mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    En retard -- {overdueDevoirs.length} devoir{overdueDevoirs.length > 1 ? 's' : ''}
                                </h3>
                                <div className="space-y-2">
                                    {overdueDevoirs.map(d => (
                                        <div key={d.id} className="flex items-center justify-between bg-white rounded-xl p-4 border border-danger-500/10">
                                            <div>
                                                <p className="font-semibold text-slate-900">{d.title}</p>
                                                <p className="text-sm text-slate-500 mt-0.5">{d.module?.name}</p>
                                            </div>
                                            <button onClick={() => handleToggle(d)}
                                                className="px-4 py-2 rounded-xl text-sm font-semibold bg-danger-50 text-danger-700 hover:bg-danger-500/20 transition"
                                            >
                                                Marquer fait
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Pending Devoirs */}
                        <motion.div variants={item} className="card p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                    </div>
                                    Devoirs en attente
                                </h3>
                                <Link href={route('devoirs.index')} className="text-sm font-semibold text-primary-600 hover:underline">
                                    Voir tous
                                </Link>
                            </div>
                            {pendingDevoirs.length === 0 ? (
                                <div className="text-center py-8 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-success-50 rounded-full flex items-center justify-center mb-4 text-success-500">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="text-slate-900 font-bold text-base mb-1">Aucun devoir en attente !</p>
                                    <p className="text-slate-500 text-sm max-w-[200px]">Bravo, vous etes parfaitement a jour dans votre travail.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pendingDevoirs.slice(0, 5).map(d => (
                                        <div key={d.id} className="flex items-center justify-between rounded-xl p-4 border border-surface-100 hover:bg-surface-50 transition group">
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-slate-900">{d.title}</p>
                                                <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                                                    <span>{d.module?.name}</span>
                                                    <span>.</span>
                                                    <Countdown deadline={d.deadline} />
                                                </div>
                                            </div>
                                            <button onClick={() => handleToggle(d)}
                                                className="px-4 py-2 rounded-xl text-sm font-semibold bg-success-50 text-success-700 hover:bg-success-50/80 transition opacity-0 group-hover:opacity-100"
                                            >
                                                Fait
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>

                        {/* Recent Lessons */}
                        <motion.div variants={item} className="card p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-accent-100 text-accent-700 flex items-center justify-center">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                    </div>
                                    Lecons recentes
                                </h3>
                                <Link href={route('lecons.index')} className="text-sm font-semibold text-primary-600 hover:underline">
                                    Voir toutes
                                </Link>
                            </div>
                            {recentLecons.length === 0 ? (
                                <div className="text-center py-8 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mb-4 text-primary-300">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                    </div>
                                    <p className="text-slate-500 font-medium text-sm">Aucune lecon publiee recemment.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {recentLecons.map(l => (
                                        <div key={l.id} className="flex items-start gap-4 rounded-xl p-4 border border-surface-100 hover:bg-surface-50 transition">
                                            <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-accent-100 flex items-center justify-center">
                                                <svg className="w-5 h-5 text-accent-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-slate-900">{l.title}</p>
                                                <p className="text-sm text-slate-500 mt-0.5">
                                                    {l.module?.name}{l.chapter && <> -- Chapitre: {l.chapter}</>}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-1">{formatDate(l.created_at)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </div>

                    <motion.div variants={item} className="lg:col-span-2">
                        <div className="card p-6 lg:sticky lg:top-24">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-warning-50 text-warning-600 flex items-center justify-center">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                                    </div>
                                    Annonces
                                </h3>
                                <Link href={route('annonces.index')} className="text-sm font-semibold text-primary-600 hover:underline">
                                    Toutes
                                </Link>
                            </div>
                            {annonces.length === 0 ? (
                                <div className="text-center py-8 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-warning-50 rounded-full flex items-center justify-center mb-4 text-warning-600">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                                        </svg>
                                    </div>
                                    <p className="text-slate-500 font-medium text-sm">Aucune nouvelle annonce.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {annonces.map(a => (
                                        <div key={a.id} className="rounded-xl p-4 bg-warning-50 border border-warning-50 hover:shadow-sm transition">
                                            <p className="font-bold text-slate-900">{a.title}</p>
                                            <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">{a.content}</p>
                                            <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
                                                <span>{formatDate(a.created_at)}</span>
                                                <span>.</span>
                                                <span>{a.author?.name}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </AuthenticatedLayout>
    );
}
