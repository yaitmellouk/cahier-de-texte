import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export default function Modules({ auth, modules, isAdmin, stats, recentEntries = [], upcomingSessions = [] }) {
    const statCards = [
        {
            title: 'Mes Modules',
            value: stats?.totalModules ?? 0,
            icon: (
                <svg className="w-6 h-6 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
            ),
            bgColor: 'bg-indigo-50',
            textColor: 'text-brand-primary',
        },
        {
            title: 'Activités (Cahier)',
            value: stats?.totalDiaryEntries ?? 0,
            icon: (
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 10c-4.418 0-8-1.79-8-4V6a2 2 0 012-2h12a2 2 0 012 2v8c0 2.21-3.582 4-8 4z" />
                </svg>
            ),
            bgColor: 'bg-purple-50',
            textColor: 'text-purple-700',
        },
        {
            title: 'Mes Groupes',
            value: stats?.totalGroups ?? 0,
            icon: (
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
            bgColor: 'bg-emerald-50',
            textColor: 'text-emerald-700',
        },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <AuthenticatedLayout

            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                            Tableau de bord Enseignant
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">Gérez vos modules et activités pédagogiques</p>
                    </div>
                </div>
            }
        >
            <Head title="Mes Modules" />

            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                
                {/* Stats Grid */}
                <motion.div 
                    initial="hidden" animate="visible" variants={containerVariants}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {statCards.map((card, index) => (
                        <motion.div key={index} variants={itemVariants}
                            className="bg-white rounded-[24px] shadow-card p-6 flex items-center gap-6 border border-gray-100 hover:shadow-card-hover transition duration-300">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${card.bgColor}`}>
                                {card.icon}
                            </div>
                            <div>
                                <div className={`text-3xl font-black ${card.textColor}`}>{card.value}</div>
                                <div className="text-sm font-semibold text-gray-500 mt-1">{card.title}</div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    
                    {/* Left Column: Modules Grid */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">📚</span>
                                Mes Modules Assignés
                            </h3>
                        </div>

                        {modules.length > 0 ? (
                            <motion.div initial="hidden" animate="visible" variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {modules.map((module) => (
                                    <motion.div key={module.id} variants={itemVariants} className="bg-white rounded-[24px] shadow-card border border-gray-100 overflow-hidden flex flex-col hover:shadow-card-hover transition duration-300">
                                        <div className="p-6 flex-1">
                                            <div className="flex justify-between items-start mb-4 gap-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl border border-indigo-100 shadow-sm flex-shrink-0">
                                                    {module.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div className="text-right">
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-700">
                                                        {module.level?.name ?? 'N/A'}
                                                    </span>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {module.field?.name ?? 'N/A'}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <h4 className="text-lg font-bold text-gray-900 mb-2 truncate" title={module.name}>
                                                {module.name}
                                            </h4>
                                            <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px]">
                                                {module.description || 'Aucune description fournie.'}
                                            </p>
                                        </div>
                                        <div className="bg-gray-50/50 p-4 border-t border-gray-100 flex gap-3">
                                            <Link
                                                href={route('diary-entries.create', { module: module.id })}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-primary text-white rounded-xl text-sm font-semibold hover:bg-brand-dark transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                                Ajouter Activité
                                            </Link>
                                            <Link
                                                href={`/diary-entries?module=${module.id}`}
                                                className="w-12 flex items-center justify-center bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 hover:text-brand-primary transition-colors"
                                                title="Voir l'historique"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        ) : (
                            <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 border-dashed p-12 text-center flex flex-col items-center justify-center">
                                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                </div>
                                <h4 className="text-gray-900 font-bold mb-1">Aucun module assigné</h4>
                                <p className="text-gray-500 text-sm max-w-sm">Vous n'avez pas encore de modules affectés. Contactez l'administrateur de votre établissement.</p>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Recent Activities */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">📝</span>
                            <h3 className="text-lg font-bold text-gray-900">
                                Activités Récentes
                            </h3>
                        </div>

                        <div className="bg-white rounded-[24px] shadow-card border border-gray-100 overflow-hidden">
                            {recentEntries.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {recentEntries.map((entry) => (
                                        <div key={entry.id} className="p-5 hover:bg-gray-50 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <Link href={`/diary-entries/${entry.id}`} className="font-bold text-brand-primary hover:text-brand-dark transition-colors line-clamp-1 flex-1 pr-4">
                                                    {entry.module?.name ?? 'Module inconnu'}
                                                </Link>
                                                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
                                                    {formatDate(entry.session_date)}
                                                </span>
                                            </div>
                                            
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 font-medium">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                                <span>{entry.group?.name ?? 'Groupe inconnu'}</span>
                                            </div>
                                            
                                            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                                                {entry.content ? entry.content : <span className="italic opacity-50">Aucun contenu textuel</span>}
                                            </p>
                                        </div>
                                    ))}
                                    <div className="p-4 bg-gray-50/50 text-center border-t border-gray-100">
                                        <Link href="/diary-entries" className="text-sm font-bold text-brand-primary hover:text-brand-dark transition-colors flex items-center justify-center gap-1">
                                            Voir tout l'historique
                                            <svg className="w-4 h-4 relative top-[1px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-10 text-center flex flex-col items-center justify-center">
                                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <p className="text-gray-500 text-sm">Aucune activité récente à afficher depuis ce cahier de texte.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}
