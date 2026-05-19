import React from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { motion } from 'framer-motion';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0 } };

export default function StudentAnnonces({ auth, annonces }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-bold text-slate-900">Annonces</h2>}
        >
            <Head title="Annonces" />

            {annonces.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <p className="text-slate-400 font-medium">Aucune annonce pour le moment.</p>
                </div>
            ) : (
                <motion.div variants={container} initial="hidden" animate="show" className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-warning-600 via-warning-50 to-transparent hidden md:block" />

                    <div className="space-y-4">
                        {annonces.map((a, i) => (
                            <motion.div key={a.id} variants={item} className="relative md:pl-16">
                                {/* Timeline dot */}
                                <div className="absolute left-4 top-6 w-4 h-4 rounded-full bg-warning-600 border-2 border-white shadow-sm hidden md:block" />

                                <div className="card-hover p-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-warning-50 flex items-center justify-center flex-shrink-0">
                                            <svg className="w-5 h-5 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="font-bold text-slate-900">{a.title}</h3>
                                                <div className="flex-shrink-0">
                                                    {!a.group_id
                                                        ? <span className="badge-success">Global</span>
                                                        : <span className="badge-primary">{a.group?.name}</span>
                                                    }
                                                </div>
                                            </div>
                                            <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap leading-relaxed">{a.content}</p>
                                            <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
                                                <span>{formatDate(a.created_at)}</span>
                                                <span>.</span>
                                                <span>{a.author?.name}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </AuthenticatedLayout>
    );
}
