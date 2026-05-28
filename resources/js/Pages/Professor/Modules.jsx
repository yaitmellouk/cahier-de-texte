import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function Modules({ auth, modules, isAdmin, stats, recentEntries = [], upcomingSessions = [] }) {
    const statCards = [
        { title: 'Mes Modules', value: stats?.totalModules ?? 0, color: 'bg-primary-50 text-primary-600' },
        { title: 'Activités (Cahier)', value: stats?.totalDiaryEntries ?? 0, color: 'bg-violet-50 text-violet-600' },
        { title: 'Mes Groupes', value: stats?.totalGroups ?? 0, color: 'bg-accent-50 text-accent-600' },
    ];

    const statIcons = [
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8-4 8 4-8 4-8-4Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M4 12l8 4 8-4M4 17l8 4 8-4" /></svg>,
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="1" /><path strokeLinecap="round" d="M4 9h16M9 3v4M15 3v4" /></svg>,
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-5-5.92" /></svg>,
    ];

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Tableau de bord Enseignant</h1>
                    <p className="text-sm text-slate-500 mt-1">Gérez vos modules et activités pédagogiques</p>
                </div>
            }
        >
            <Head title="Mes Modules" />

            <div className="space-y-8">
                {/* Stats */}
                <motion.div initial="hidden" animate="visible" variants={containerVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {statCards.map((card, index) => (
                        <motion.div key={index} variants={itemVariants} className="card-hover p-5 flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                                {statIcons[index]}
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                                <div className="text-sm text-slate-500">{card.title}</div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Modules */}
                    <div className="xl:col-span-2 space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900">Mes Modules Assignés</h2>

                        {modules.length > 0 ? (
                            <motion.div initial="hidden" animate="visible" variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {modules.map((module) => (
                                    <motion.div key={module.id} variants={itemVariants} className="card-hover flex flex-col">
                                        <div className="p-5 flex-1">
                                            <div className="flex justify-between items-start mb-3 gap-3">
                                                <div className="w-11 h-11 bg-primary-50 text-primary-700 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">
                                                    {module.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div className="text-right">
                                                    <span className="badge badge-neutral">{module.level?.name ?? 'N/A'}</span>
                                                    <div className="text-xs text-slate-400 mt-1">{module.field?.name ?? 'N/A'}</div>
                                                </div>
                                            </div>
                                            <h3 className="text-base font-semibold text-slate-900 mb-1 truncate">{module.name}</h3>
                                            <p className="text-sm text-slate-500 line-clamp-2">{module.description || 'Aucune description fournie.'}</p>
                                        </div>
                                        <div className="px-5 py-3 border-t border-surface-200 flex gap-2">
                                            <Link href={route('diary-entries.create', { module: module.id })} className="btn-primary btn-sm flex-1 justify-center">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                                                Ajouter Activité
                                            </Link>
                                            <Link href={`/diary-entries?module=${module.id}`} className="btn-secondary btn-sm" title="Voir l'historique">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        ) : (
                            <div className="card p-12 text-center">
                                <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8-4 8 4-8 4-8-4Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M4 12l8 4 8-4M4 17l8 4 8-4" /></svg>
                                </div>
                                <h4 className="text-slate-900 font-semibold mb-1">Aucun module assigné</h4>
                                <p className="text-slate-500 text-sm max-w-sm mx-auto">Contactez l'administrateur de votre établissement.</p>
                            </div>
                        )}
                    </div>

                    {/* Recent entries */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900">Activités Récentes</h2>

                        <div className="card overflow-hidden">
                            {recentEntries.length > 0 ? (
                                <div className="divide-y divide-surface-200">
                                    {recentEntries.map((entry) => (
                                        <div key={entry.id} className="p-4 hover:bg-surface-50 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <Link href={`/diary-entries/${entry.id}`} className="font-semibold text-primary-600 hover:text-primary-700 transition-colors line-clamp-1 flex-1 pr-3 text-sm">
                                                    {entry.module?.name ?? 'Module inconnu'}
                                                </Link>
                                                <span className="badge badge-neutral text-[11px]">{formatDate(entry.session_date)}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 20a6 6 0 0 1 12 0" /></svg>
                                                <span>{entry.group?.name ?? 'Groupe inconnu'}</span>
                                            </div>
                                            <p className="text-sm text-slate-500 line-clamp-2">
                                                {entry.content ? entry.content : <span className="italic">Aucun contenu</span>}
                                            </p>
                                        </div>
                                    ))}
                                    <div className="p-3 bg-surface-50 text-center border-t border-surface-200">
                                        <Link href="/diary-entries" className="text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors inline-flex items-center gap-1">
                                            Voir tout l'historique
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" /></svg>
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-10 text-center">
                                    <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                        <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <p className="text-slate-500 text-sm">Aucune activité récente.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
